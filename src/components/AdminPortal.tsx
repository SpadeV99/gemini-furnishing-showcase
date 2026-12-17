import { useEffect, useMemo, useState, type FormEvent, type ChangeEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  LogOut,
  Upload,
  Pin,
  Trash2,
  Plus,
  Pencil,
  X,
  ExternalLink,
  CheckCircle2,
  Copy,
  Database,
  FolderOpen,
  Eye,
  EyeOff,
  Search,
  Save,
  Users,
  UserPlus,
  LayoutGrid,
  ShieldCheck,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GEMINI_BRANCHES } from '../data/branches';
import {
  fetchGeminiProjects,
  createGeminiProject,
  updateGeminiProject,
  deleteGeminiProject,
  togglePinGeminiProject,
  uploadGeminiProjectImage,
  type GeminiProjectRecord,
} from '../lib/geminiProjects';

const PROJECT_CATEGORIES = [
  'PVC Ceiling — Plain Design',
  'PVC Ceiling — Drop Design',
  'PVC Ceiling — Cove Design',
  'Fluted Wall (Quadro)',
  'UV Marble Boards',
  'Combined UV + Fluted Wall',
  'Exterior Cladding',
];

const SCHEMA_SQL_SNIPPET = `CREATE TABLE IF NOT EXISTS public.gemini_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'ceiling',
  branch TEXT DEFAULT 'Abulug Branch',
  location TEXT,
  area_sqm TEXT,
  image_url TEXT,
  before_image_url TEXT,
  is_pinned BOOLEAN DEFAULT false,
  completed_date DATE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.gemini_projects ADD COLUMN IF NOT EXISTS before_image_url TEXT;
ALTER TABLE public.gemini_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gemini Public Read" ON public.gemini_projects FOR SELECT USING (true);
CREATE POLICY "Gemini Admin Insert" ON public.gemini_projects FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Gemini Admin Update" ON public.gemini_projects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Gemini Admin Delete" ON public.gemini_projects FOR DELETE TO authenticated USING (true);`;

interface AdminPortalProps {
  onNavigateHome: () => void;
}

interface StaffAccount {
  id: string;
  email: string;
  fullName: string;
  branch: string;
  role: 'super_admin' | 'branch_staff';
  createdAt: string;
  lastSignInAt: string | null;
}

const SUPER_ADMIN_EMAILS = ['admin@geminifurnishing.ph'];

export function AdminPortal({ onNavigateHome }: AdminPortalProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminTab, setAdminTab] = useState<'projects' | 'staff'>('projects');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Super Admin Staff Management state
  const [staffList, setStaffList] = useState<StaffAccount[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [staffFullName, setStaffFullName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffBranch, setStaffBranch] = useState(GEMINI_BRANCHES[0].name);
  const [staffRole, setStaffRole] = useState<'branch_staff' | 'super_admin'>('branch_staff');
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [staffMsg, setStaffMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Dashboard list state
  const [projects, setProjects] = useState<GeminiProjectRecord[]>([]);
  const [tableMissing, setTableMissing] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [branchFilter, setBranchFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Create / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [branch, setBranch] = useState(GEMINI_BRANCHES[0].name);
  const [category, setCategory] = useState(PROJECT_CATEGORIES[2]);
  const [location, setLocation] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [completedDate, setCompletedDate] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [uploadingAfter, setUploadingAfter] = useState(false);
  const [uploadingBefore, setUploadingBefore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const isSuperAdmin = useMemo(() => {
    if (!session?.user) return false;
    const uEmail = (session.user.email || '').toLowerCase();
    const uRole = String(session.user.user_metadata?.role || '').toLowerCase();
    return uRole === 'super_admin' || SUPER_ADMIN_EMAILS.includes(uEmail);
  }, [session]);

  const assignedBranch = useMemo(() => {
    if (!session?.user) return GEMINI_BRANCHES[0].name;
    const b = String(session.user.user_metadata?.branch || '').trim();
    return b || GEMINI_BRANCHES[0].name;
  }, [session]);

  const loadProjects = async () => {
    setLoadingList(true);
    const res = await fetchGeminiProjects();
    setProjects(res.raw);
    setTableMissing(res.tableMissing);
    setLoadingList(false);
  };

  const loadStaffAccounts = async (accessToken: string) => {
    setLoadingStaff(true);
    setStaffMsg(null);
    try {
      const resp = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = (await resp.json()) as {
        success?: boolean;
        users?: StaffAccount[];
        error?: string;
      };
      if (!resp.ok || !data.success) {
        setStaffMsg({ type: 'err', text: data.error || 'Could not load staff accounts.' });
      } else {
        setStaffList(data.users || []);
      }
    } catch {
      setStaffMsg({ type: 'err', text: 'Unable to reach /api/admin/users endpoint.' });
    } finally {
      setLoadingStaff(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadProjects();
      if (!isSuperAdmin && assignedBranch) {
        setBranch(assignedBranch);
        setBranchFilter(assignedBranch);
      } else if (isSuperAdmin && session.access_token) {
        loadStaffAccounts(session.access_token);
      }
    }
  }, [session, isSuperAdmin, assignedBranch]);

  const handleCreateStaff = async (e: FormEvent) => {
    e.preventDefault();
    if (!session?.access_token) return;
    setCreatingStaff(true);
    setStaffMsg(null);
    try {
      const resp = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          fullName: staffFullName,
          email: staffEmail,
          password: staffPassword,
          branch: staffBranch,
          role: staffRole,
        }),
      });
      const data = (await resp.json()) as { success?: boolean; error?: string };
      if (!resp.ok || !data.success) {
        setStaffMsg({ type: 'err', text: data.error || 'Failed to create staff account.' });
      } else {
        setStaffMsg({
          type: 'ok',
          text: `Created login for ${staffEmail} (${staffRole === 'super_admin' ? 'Super Admin' : staffBranch}).`,
        });
        setStaffFullName('');
        setStaffEmail('');
        setStaffPassword('');
        setStaffRole('branch_staff');
        await loadStaffAccounts(session.access_token);
      }
    } catch {
      setStaffMsg({ type: 'err', text: 'Network error creating staff account.' });
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleDeleteStaff = async (account: StaffAccount) => {
    if (!session?.access_token) return;
    if (!window.confirm(`Revoke login access for ${account.email}?`)) return;
    setStaffMsg(null);
    try {
      const resp = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ userId: account.id }),
      });
      const data = (await resp.json()) as { success?: boolean; error?: string };
      if (!resp.ok || !data.success) {
        setStaffMsg({ type: 'err', text: data.error || 'Failed to delete account.' });
      } else {
        setStaffMsg({ type: 'ok', text: `Removed account ${account.email}.` });
        await loadStaffAccounts(session.access_token);
      }
    } catch {
      setStaffMsg({ type: 'err', text: 'Network error removing account.' });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setBranch(GEMINI_BRANCHES[0].name);
    setCategory(PROJECT_CATEGORIES[2]);
    setLocation('');
    setAreaSqm('');
    setCompletedDate('');
    setDescription('');
    setImageUrl('');
    setBeforeImageUrl('');
    setIsPinned(false);
  };

  const startEdit = (proj: GeminiProjectRecord) => {
    setEditingId(proj.id);
    setTitle(proj.title || '');
    setBranch(proj.branch || GEMINI_BRANCHES[0].name);
    setCategory(proj.category || PROJECT_CATEGORIES[2]);
    setLocation(proj.location || '');
    setAreaSqm(proj.area_sqm || '');
    setCompletedDate(proj.completed_date || '');
    setDescription(proj.description || '');
    setImageUrl(proj.image_url || '');
    setBeforeImageUrl(proj.before_image_url || '');
    setIsPinned(Boolean(proj.is_pinned));
    setFormMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      setAuthLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes('invalid login credentials')) {
        setAuthError('Invalid email or password. Only authorized Gemini Furnishing staff can sign in.');
      } else {
        setAuthError(error.message);
      }
    }
    setAuthLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    slot: 'after' | 'before'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (slot === 'after') setUploadingAfter(true);
    else setUploadingBefore(true);
    setFormMsg(null);

    try {
      const publicUrl = await uploadGeminiProjectImage(file);
      if (slot === 'after') {
        setImageUrl(publicUrl);
        setFormMsg({ type: 'ok', text: 'Finished (After) photo uploaded.' });
      } else {
        setBeforeImageUrl(publicUrl);
        setFormMsg({ type: 'ok', text: 'Before photo uploaded.' });
      }
    } catch (err) {
      setFormMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to upload image.',
      });
    } finally {
      if (slot === 'after') setUploadingAfter(false);
      else setUploadingBefore(false);
      e.target.value = '';
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormMsg(null);

    const payload = {
      title,
      description,
      category,
      branch,
      location,
      area_sqm: areaSqm,
      image_url: imageUrl,
      before_image_url: beforeImageUrl,
      is_pinned: isPinned,
      completed_date: completedDate || null,
    };

    try {
      if (editingId) {
        await updateGeminiProject(editingId, payload);
        setFormMsg({ type: 'ok', text: 'Installation updated on the live showcase.' });
      } else {
        await createGeminiProject(payload);
        setFormMsg({ type: 'ok', text: 'Installation published to the live showcase.' });
      }
      resetForm();
      await loadProjects();
    } catch (err) {
      setFormMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not save installation.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (proj: GeminiProjectRecord) => {
    try {
      await togglePinGeminiProject(proj.id, !proj.is_pinned);
      await loadProjects();
    } catch (err) {
      setFormMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update pin status.',
      });
    }
  };

  const handleDelete = async (proj: GeminiProjectRecord) => {
    if (!window.confirm(`Delete "${proj.title}" from Gemini Furnishing?`)) return;
    try {
      await deleteGeminiProject(proj.id);
      if (editingId === proj.id) resetForm();
      await loadProjects();
    } catch (err) {
      setFormMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete installation.',
      });
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SCHEMA_SQL_SNIPPET);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      // ignore clipboard error
    }
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((proj) => {
      const matchesBranch =
        branchFilter === 'All' || (proj.branch || '').toLowerCase() === branchFilter.toLowerCase();
      const matchesQuery =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        (proj.category || '').toLowerCase().includes(q) ||
        (proj.location || '').toLowerCase().includes(q);
      return matchesBranch && matchesQuery;
    });
  }, [projects, branchFilter, searchQuery]);

  const stats = useMemo(() => {
    const pinnedCount = projects.filter((p) => p.is_pinned).length;
    const byBranch = GEMINI_BRANCHES.map((b) => ({
      name: b.name.replace(' Branch', ''),
      fullName: b.name,
      count: projects.filter((p) => p.branch === b.name).length,
    }));
    return { total: projects.length, pinned: pinnedCount, byBranch };
  }, [projects]);

  if (checkingAuth) {
    return (
      <div className="admin-login-page">
        <div className="mono" style={{ color: 'rgba(250,248,244,0.65)', fontSize: 13 }}>
          Verifying staff session...
        </div>
      </div>
    );
  }

  /* 1. Editorial Split Staff Login Gate */
  if (!session) {
    return (
      <div className="admin-split-login">
        <aside className="admin-split-login__visual">
          <img
            src="/images/hero-interior.jpg"
            alt="Gemini Furnishing Architectural Interior"
            className="admin-split-login__bg"
          />
          <div className="admin-split-login__scrim" aria-hidden="true" />

          <div className="admin-split-login__visual-inner">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div className="brand-lockup">
                <img
                  src="/gemini-logo.jpg"
                  alt="Gemini Furnishing Logo"
                  className="brand-lockup__logo"
                />
                <span className="brand-lockup__text">
                  <span className="brand-script brand-lockup__script">Gemini</span>
                  <span className="brand-lockup__sub">Furnishing</span>
                </span>
              </div>

              <button
                type="button"
                className="admin-visual-back"
                onClick={onNavigateHome}
              >
                <ArrowLeft size={13} />
                <span>Public Site</span>
              </button>
            </div>

            <div className="admin-split-login__visual-bottom">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span className="hero-editorial__line" aria-hidden="true" />
                <span className="tracked" style={{ color: 'var(--brass)' }}>
                  Internal Operations Portal
                </span>
              </div>

              <h1 className="display-title" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', color: 'var(--ivory)', marginBottom: 14 }}>
                Portfolio &amp; Branch
                <br />
                <em>Command</em>
              </h1>

              <p style={{ fontSize: 14, color: 'rgba(250,248,244,0.72)', maxWidth: 420, margin: '0 0 28px' }}>
                Manage completed Gemini Furnishing ceiling, fluted wall, UV marble, and turnkey
                installations across all three Northern Luzon branches.
              </p>

              <div className="admin-split-login__branches">
                <span className="mono">01 ABULUG</span>
                <span className="mono">02 TUGUEGARAO</span>
                <span className="mono">03 TABUK</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="admin-split-login__form-side">
          <div className="admin-split-login__form-box">
            <div style={{ marginBottom: 22 }}>
              <span className="tracked" style={{ color: 'var(--brass-deep)', display: 'block', marginBottom: 6 }}>
                Authorized Staff Only
              </span>
              <h2 className="display-title" style={{ fontSize: 32, color: 'var(--ink)' }}>
                Staff <em>Sign In</em>
              </h2>
            </div>

            <div className="admin-warning-banner" role="alert">
              <div className="admin-warning-banner__head">
                <ShieldAlert size={15} />
                <span>Warning · Restricted Access</span>
              </div>
              <p className="admin-warning-banner__text">
                This portal is strictly for authorized Gemini Furnishing personnel.
                Unauthorized access attempts, probing, or credential misuse are prohibited and
                monitored.
              </p>
              <button
                type="button"
                className="admin-warning-banner__link"
                onClick={onNavigateHome}
              >
                <ArrowLeft size={12} />
                <span>Return to Public Showcase</span>
              </button>
            </div>

            {authError && <div className="admin-alert admin-alert--err">{authError}</div>}

            <form onSubmit={handleLogin} style={{ display: 'grid', gap: 18 }}>
              <div className="field">
                <label htmlFor="admin-email">Staff Email</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@geminifurnishing.ph"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="admin-password">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ width: '100%', paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--stone)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      padding: 4,
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary"
                disabled={authLoading}
                style={{ width: '100%', marginTop: 6, padding: '14px 20px' }}
              >
                <span>{authLoading ? 'Authenticating...' : 'Sign In to Portal'}</span>
                {!authLoading && <ArrowRight size={15} />}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  /* 2. Authenticated Admin Dashboard */
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar__inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src="/gemini-logo.jpg"
              alt="Gemini Furnishing"
              className="brand-lockup__logo"
              style={{ width: 38, height: 38 }}
            />
            <div>
              <span className="brand-script" style={{ fontSize: 20, color: 'var(--brass)' }}>
                Gemini
              </span>
              <span
                className="mono"
                style={{
                  marginLeft: 10,
                  fontSize: 11,
                  color: 'rgba(250,248,244,0.6)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                Admin Portal
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span
              className={`badge ${isSuperAdmin ? 'badge--brass' : 'badge--stock'}`}
              style={{ fontSize: 10.5 }}
            >
              <ShieldCheck size={11} />
              {isSuperAdmin ? 'Super Admin · All Branches' : `${assignedBranch} Staff`}
            </span>
            <span className="mono" style={{ fontSize: 12, color: 'rgba(250,248,244,0.7)' }}>
              {session.user.email}
            </span>
            <button
              type="button"
              className="btn btn--outline-dark btn--sm"
              onClick={onNavigateHome}
            >
              <span>Public Site</span>
              <ExternalLink size={13} />
            </button>
            <button type="button" className="btn btn--brass btn--sm" onClick={handleSignOut}>
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 28, paddingBottom: 64 }}>
        {isSuperAdmin && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div className="pkg-tabs" role="tablist" aria-label="Admin portal sections">
              <button
                type="button"
                role="tab"
                aria-selected={adminTab === 'projects'}
                className={`pkg-tab ${adminTab === 'projects' ? 'pkg-tab--active' : ''}`}
                onClick={() => setAdminTab('projects')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <LayoutGrid size={13} />
                <span>Portfolio Manager</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={adminTab === 'staff'}
                className={`pkg-tab ${adminTab === 'staff' ? 'pkg-tab--active' : ''}`}
                onClick={() => setAdminTab('staff')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Users size={13} />
                <span>Branch Staff Accounts ({staffList.length})</span>
              </button>
            </div>
          </div>
        )}
        {/* Branch KPI Summary Strip */}
        <div className="admin-kpi-strip">
          <div className="admin-kpi-card">
            <span className="tracked">Total Live</span>
            <strong className="mono admin-kpi-card__val">{stats.total}</strong>
          </div>
          <div className="admin-kpi-card">
            <span className="tracked">Flagship Pinned</span>
            <strong className="mono admin-kpi-card__val" style={{ color: 'var(--brass-deep)' }}>
              {stats.pinned}
            </strong>
          </div>
          {stats.byBranch.map((b) => (
            <div key={b.fullName} className="admin-kpi-card">
              <span className="tracked">{b.name}</span>
              <strong className="mono admin-kpi-card__val">{b.count}</strong>
            </div>
          ))}
        </div>

        {tableMissing && (
          <div className="admin-setup-banner">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <Database size={18} color="#C77E0A" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', color: 'var(--ink)', marginBottom: 4 }}>
                  One-Time Supabase Table Setup Required (`gemini_projects`)
                </strong>
                <p style={{ margin: '0 0 10px', fontSize: 13, color: '#524D43' }}>
                  Run <code className="mono">supabase/gemini_schema.sql</code> in your Supabase Pro
                  SQL Editor once to create Gemini Furnishing&apos;s isolated projects table.
                </p>
                <button type="button" className="btn btn--primary btn--sm" onClick={handleCopySql}>
                  <Copy size={13} />
                  <span>{copiedSql ? 'SQL Copied!' : 'Copy Setup SQL'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {isSuperAdmin && adminTab === 'staff' ? (
          <div className="admin-grid">
            {/* Left: Create Branch Staff Account */}
            <section className="admin-panel">
              <div style={{ marginBottom: 20 }}>
                <span className="tracked">Super Admin Provisioning</span>
                <h1 className="display-title" style={{ fontSize: 28, marginTop: 4, color: 'var(--ink)' }}>
                  Create <em>Branch Account</em>
                </h1>
                <p style={{ fontSize: 13, color: '#524D43', margin: '6px 0 0' }}>
                  Create a designated login for Abulug, Tuguegarao, or Tabuk staff. They sign
                  in at the same <code className="mono">/geminifurnishing</code> URL with their
                  assigned branch scope.
                </p>
              </div>

              {staffMsg && (
                <div
                  className={`admin-alert ${
                    staffMsg.type === 'ok' ? 'admin-alert--ok' : 'admin-alert--err'
                  }`}
                >
                  {staffMsg.type === 'ok' && <CheckCircle2 size={15} style={{ flexShrink: 0 }} />}
                  <span>{staffMsg.text}</span>
                </div>
              )}

              <form className="form-grid" onSubmit={handleCreateStaff}>
                <div className="field field--full">
                  <label htmlFor="s-name">Staff Full Name</label>
                  <input
                    id="s-name"
                    type="text"
                    required
                    placeholder="e.g. Christine — Abulug Coordinator"
                    value={staffFullName}
                    onChange={(e) => setStaffFullName(e.target.value)}
                  />
                </div>

                <div className="field field--full">
                  <label htmlFor="s-email">Login Email</label>
                  <input
                    id="s-email"
                    type="email"
                    required
                    placeholder="e.g. abulug@geminifurnishing.ph"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="s-branch">Assigned Branch</label>
                  <select
                    id="s-branch"
                    value={staffBranch}
                    disabled={staffRole === 'super_admin'}
                    onChange={(e) => setStaffBranch(e.target.value)}
                  >
                    {GEMINI_BRANCHES.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="s-role">Access Level</label>
                  <select
                    id="s-role"
                    value={staffRole}
                    onChange={(e) =>
                      setStaffRole(e.target.value as 'branch_staff' | 'super_admin')
                    }
                  >
                    <option value="branch_staff">Branch Staff (Designated Branch)</option>
                    <option value="super_admin">Super Admin (All Branches + Users)</option>
                  </select>
                </div>

                <div className="field field--full">
                  <label htmlFor="s-pass">Initial Password (min 6 chars)</label>
                  <input
                    id="s-pass"
                    type="text"
                    required
                    minLength={6}
                    placeholder="e.g. GeminiAbulug2026!"
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                  />
                </div>

                <div className="field field--full">
                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={creatingStaff}
                    style={{ width: '100%' }}
                  >
                    <UserPlus size={15} />
                    <span>{creatingStaff ? 'Creating Account...' : 'Create Staff Login'}</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Right: Active Gemini Furnishing Accounts */}
            <section className="admin-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginBottom: 18,
                }}
              >
                <div>
                  <span className="tracked">Active Credentials</span>
                  <h2 className="display-title" style={{ fontSize: 28, marginTop: 4, color: 'var(--ink)' }}>
                    Gemini <em>Accounts</em>
                  </h2>
                </div>
                <span className="mono" style={{ fontSize: 12, color: 'var(--stone)' }}>
                  {staffList.length} ACTIVE
                </span>
              </div>

              {loadingStaff ? (
                <div className="mono" style={{ fontSize: 13, color: 'var(--stone)', padding: 20 }}>
                  Loading staff accounts...
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {staffList.map((acct) => {
                    const isSelf = acct.id === session.user.id;
                    return (
                      <article key={acct.id} className="admin-project-row">
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>
                              {acct.fullName || acct.email}
                            </strong>
                            <span
                              className={`badge ${
                                acct.role === 'super_admin' ? 'badge--brass' : 'badge--stock'
                              }`}
                            >
                              {acct.role === 'super_admin' ? 'Super Admin' : acct.branch}
                            </span>
                            {isSelf && (
                              <span className="mono" style={{ fontSize: 10.5, color: 'var(--stone)' }}>
                                (You)
                              </span>
                            )}
                          </div>
                          <div className="mono" style={{ fontSize: 12, color: 'var(--stone)', marginTop: 3 }}>
                            {acct.email}
                            {acct.lastSignInAt
                              ? ` · Last sign-in ${new Date(acct.lastSignInAt).toLocaleDateString()}`
                              : ' · Never signed in'}
                          </div>
                        </div>

                        {!isSelf && (
                          <button
                            type="button"
                            className="icon-btn icon-btn--light"
                            title={`Revoke ${acct.email}`}
                            onClick={() => handleDeleteStaff(acct)}
                            style={{ color: 'var(--wine)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : (
        <div className="admin-grid">
          {/* Left: Publish / Edit Installation */}
          <section className="admin-panel">
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 20,
              }}
            >
              <div>
                <span className="tracked">
                  {editingId ? 'Editing Existing Project' : 'Portfolio Manager'}
                </span>
                <h1 className="display-title" style={{ fontSize: 28, marginTop: 4, color: 'var(--ink)' }}>
                  {editingId ? (
                    <>
                      Edit <em>Installation</em>
                    </>
                  ) : (
                    <>
                      Publish <em>Installation</em>
                    </>
                  )}
                </h1>
              </div>

              {editingId && (
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={resetForm}
                >
                  <X size={13} />
                  <span>Cancel Edit</span>
                </button>
              )}
            </div>

            {formMsg && (
              <div
                className={`admin-alert ${
                  formMsg.type === 'ok' ? 'admin-alert--ok' : 'admin-alert--err'
                }`}
              >
                {formMsg.type === 'ok' && <CheckCircle2 size={15} style={{ flexShrink: 0 }} />}
                <span>{formMsg.text}</span>
              </div>
            )}

            <form className="form-grid" onSubmit={handleSaveProject}>
              <div className="field field--full">
                <label htmlFor="p-title">Project Title</label>
                <input
                  id="p-title"
                  type="text"
                  required
                  placeholder="e.g. Modern Residence PVC Cove Ceiling"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="p-branch">Branch</label>
                <select
                  id="p-branch"
                  value={isSuperAdmin ? branch : assignedBranch}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setBranch(e.target.value)}
                >
                  {GEMINI_BRANCHES.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="p-cat">System / Package</label>
                <select
                  id="p-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="p-loc">Town / City Location</label>
                <input
                  id="p-loc"
                  type="text"
                  placeholder="e.g. Tuguegarao City"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="p-area">Area Coverage</label>
                <input
                  id="p-area"
                  type="text"
                  placeholder="e.g. 48 sqm"
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                />
              </div>

              <div className="field field--full">
                <label htmlFor="p-date">Completion Date (Optional)</label>
                <input
                  id="p-date"
                  type="date"
                  value={completedDate}
                  onChange={(e) => setCompletedDate(e.target.value)}
                />
              </div>

              {/* Finished (After) Photo */}
              <div className="field field--full">
                <label>Finished (After) Installation Photo</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className="btn btn--secondary btn--sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>{uploadingAfter ? 'Uploading...' : 'Upload After Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'after')}
                      style={{ display: 'none' }}
                      disabled={uploadingAfter}
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Or paste finished photo URL..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    style={{ flex: 1, minWidth: 180 }}
                  />
                </div>
                {imageUrl && (
                  <div
                    style={{
                      marginTop: 8,
                      height: 124,
                      borderRadius: 'var(--radius)',
                      overflow: 'hidden',
                      border: '1px solid var(--line)',
                    }}
                  >
                    <img
                      src={imageUrl}
                      alt="Finished preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}
              </div>

              {/* Optional Before Photo */}
              <div className="field field--full">
                <label>Before Photo (Optional — enables Before/After flip on card)</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>{uploadingBefore ? 'Uploading...' : 'Upload Before Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'before')}
                      style={{ display: 'none' }}
                      disabled={uploadingBefore}
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Optional before photo URL..."
                    value={beforeImageUrl}
                    onChange={(e) => setBeforeImageUrl(e.target.value)}
                    style={{ flex: 1, minWidth: 180 }}
                  />
                </div>
                {beforeImageUrl && (
                  <div
                    style={{
                      marginTop: 8,
                      height: 100,
                      borderRadius: 'var(--radius)',
                      overflow: 'hidden',
                      border: '1px solid var(--line)',
                    }}
                  >
                    <img
                      src={beforeImageUrl}
                      alt="Before preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}
              </div>

              <div className="field field--full">
                <label htmlFor="p-desc">Notes / Scope (Optional)</label>
                <textarea
                  id="p-desc"
                  rows={2}
                  placeholder="Key finishes, lighting specs, or installation highlights..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="field field--full">
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    textTransform: 'none',
                    letterSpacing: 'normal',
                    fontSize: 13,
                    color: 'var(--ink)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    style={{ width: 16, height: 16 }}
                  />
                  <span>Pin as Flagship Installation</span>
                </label>
              </div>

              <div className="field field--full">
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={saving || uploadingAfter || uploadingBefore}
                  style={{ width: '100%' }}
                >
                  {editingId ? <Save size={15} /> : <Plus size={15} />}
                  <span>
                    {saving
                      ? 'Saving...'
                      : editingId
                        ? 'Save Changes'
                        : 'Publish Installation'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Right: Published Installations List with Branch Filter + Search + Edit */}
          <section className="admin-panel">
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div>
                <span className="tracked">Live on Showcase</span>
                <h2 className="display-title" style={{ fontSize: 28, marginTop: 4, color: 'var(--ink)' }}>
                  Published <em>Projects</em>
                </h2>
              </div>
              <span className="mono" style={{ fontSize: 12, color: 'var(--stone)' }}>
                {filteredProjects.length} / {projects.length}
              </span>
            </div>

            {/* Branch Filter Strip + Search */}
            <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
              <div className="filter-strip" role="tablist" aria-label="Filter projects by branch">
                {['All', ...GEMINI_BRANCHES.map((b) => b.name)].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={branchFilter === tab}
                    className={`filter-pill ${branchFilter === tab ? 'filter-pill--active' : ''}`}
                    onClick={() => setBranchFilter(tab)}
                    style={{ padding: '6px 11px', fontSize: 11 }}
                  >
                    {tab === 'All' ? 'All Branches' : tab.replace(' Branch', '')}
                  </button>
                ))}
              </div>

              <div className="catalog-search" style={{ maxWidth: '100%', flex: '1 1 auto' }}>
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search title, system, or town..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {loadingList ? (
              <div className="mono" style={{ fontSize: 13, color: 'var(--stone)', padding: 24 }}>
                Loading projects...
              </div>
            ) : filteredProjects.length === 0 ? (
              <div
                style={{
                  padding: '44px 20px',
                  textAlign: 'center',
                  backgroundColor: 'var(--ivory-deep)',
                  border: '1px dashed var(--line)',
                  borderRadius: 'var(--radius)',
                }}
              >
                <FolderOpen size={30} color="#8A8578" style={{ margin: '0 auto 10px' }} />
                <div className="display-title" style={{ fontSize: 19, color: 'var(--ink)' }}>
                  {projects.length === 0 ? 'No Projects Published Yet' : 'No Matching Projects'}
                </div>
                <p style={{ fontSize: 13, color: 'var(--stone)', margin: '6px 0 0' }}>
                  {projects.length === 0
                    ? 'Use the form on the left to add your first Gemini Furnishing installation.'
                    : 'Try clearing the branch filter or search query.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {filteredProjects.map((proj) => (
                  <article
                    key={proj.id}
                    className="admin-project-row"
                    style={{
                      borderColor: editingId === proj.id ? 'var(--brass)' : undefined,
                      boxShadow: editingId === proj.id ? '0 0 0 1px var(--brass)' : undefined,
                    }}
                  >
                    <div className="admin-project-row__thumb">
                      <img
                        src={proj.image_url || '/images/hero-interior.jpg'}
                        alt={proj.title}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>{proj.title}</strong>
                        {proj.is_pinned && <span className="badge badge--brass">Flagship</span>}
                        {proj.before_image_url && <span className="badge badge--stock">B/A</span>}
                      </div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--stone)', marginTop: 3 }}>
                        {proj.branch || 'Gemini'} · {proj.category}
                        {proj.location ? ` · ${proj.location}` : ''}
                        {proj.area_sqm ? ` · ${proj.area_sqm}` : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="icon-btn icon-btn--light"
                        title="Edit project"
                        onClick={() => startEdit(proj)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--light"
                        title={proj.is_pinned ? 'Unpin' : 'Pin as Flagship'}
                        onClick={() => handleTogglePin(proj)}
                        style={{
                          color: proj.is_pinned ? 'var(--brass-deep)' : 'var(--stone)',
                          borderColor: proj.is_pinned ? 'var(--brass)' : 'var(--line)',
                        }}
                      >
                        <Pin size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--light"
                        title="Delete project"
                        onClick={() => handleDelete(proj)}
                        style={{ color: 'var(--wine)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
        )}
      </main>
    </div>
  );
}
