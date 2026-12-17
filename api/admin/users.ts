import { createClient } from '@supabase/supabase-js';

interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

const SUPER_ADMIN_EMAILS = ['admin@geminifurnishing.ph'];

function getSupabaseUrl(): string {
  return process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
}

function getServiceKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

function getAdminClient() {
  const url = getSupabaseUrl();
  const key = getServiceKey();
  if (!url || !key) {
    throw new Error('Server Supabase credentials (SUPABASE_SERVICE_ROLE_KEY) are not configured.');
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function verifySuperAdmin(req: VercelReq) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  const headerStr = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const token = headerStr?.replace(/^Bearer\s+/i, '').trim();

  if (!token) {
    return { ok: false as const, status: 401, error: 'Missing authorization token.' };
  }

  const admin = getAdminClient();
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) {
    return { ok: false as const, status: 401, error: 'Invalid or expired session.' };
  }

  const email = (data.user.email || '').toLowerCase();
  const role = String(data.user.user_metadata?.role || '').toLowerCase();
  const isSuper = role === 'super_admin' || SUPER_ADMIN_EMAILS.includes(email);

  if (!isSuper) {
    return {
      ok: false as const,
      status: 403,
      error: 'Forbidden: Super Admin access is required to manage staff accounts.',
    };
  }

  return { ok: true as const, user: data.user, admin };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  try {
    const auth = await verifySuperAdmin(req);
    if (!auth.ok) {
      return res.status(auth.status).json({ success: false, error: auth.error });
    }

    const { admin } = auth;

    if (req.method === 'GET') {
      const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
      if (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

      // Isolate strictly to Gemini Furnishing accounts
      const staff = (data.users || [])
        .filter((u) => {
          const brand = String(u.user_metadata?.brand || '').toLowerCase();
          const email = (u.email || '').toLowerCase();
          return brand === 'gemini furnishing' || SUPER_ADMIN_EMAILS.includes(email);
        })
        .map((u) => {
          const meta = u.user_metadata || {};
          const email = (u.email || '').toLowerCase();
          const role =
            String(meta.role || '').toLowerCase() === 'super_admin' ||
            SUPER_ADMIN_EMAILS.includes(email)
              ? 'super_admin'
              : 'branch_staff';

          return {
            id: u.id,
            email: u.email || '',
            fullName: meta.full_name || meta.name || '',
            branch: meta.branch || (role === 'super_admin' ? 'All Branches (HQ)' : 'Abulug Branch'),
            role,
            createdAt: u.created_at,
            lastSignInAt: u.last_sign_in_at || null,
          };
        });

      return res.status(200).json({ success: true, users: staff });
    }

    if (req.method === 'POST') {
      const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as {
        email?: string;
        password?: string;
        fullName?: string;
        branch?: string;
        role?: string;
      };

      const email = (body.email || '').trim().toLowerCase();
      const password = (body.password || '').trim();
      const fullName = (body.fullName || '').trim();
      const branch = (body.branch || 'Abulug Branch').trim();
      const role = body.role === 'super_admin' ? 'super_admin' : 'branch_staff';

      if (!email || !email.includes('@')) {
        return res.status(400).json({ success: false, error: 'Valid email address is required.' });
      }
      if (password.length < 6) {
        return res
          .status(400)
          .json({ success: false, error: 'Password must be at least 6 characters.' });
      }

      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName || `${branch} Staff`,
          brand: 'Gemini Furnishing',
          branch: role === 'super_admin' ? 'All Branches (HQ)' : branch,
          role,
        },
      });

      if (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

      return res.status(201).json({
        success: true,
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: fullName || `${branch} Staff`,
          branch: role === 'super_admin' ? 'All Branches (HQ)' : branch,
          role,
        },
      });
    }

    if (req.method === 'DELETE') {
      const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as {
        userId?: string;
      };
      const userId = (body.userId || '').trim();
      if (!userId) {
        return res.status(400).json({ success: false, error: 'userId is required.' });
      }
      if (userId === auth.user.id) {
        return res
          .status(400)
          .json({ success: false, error: 'You cannot delete your own active Super Admin account.' });
      }

      const { error } = await admin.auth.admin.deleteUser(userId);
      if (error) {
        return res.status(400).json({ success: false, error: error.message });
      }
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ success: false, error: 'Method not allowed.' });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Internal server error.',
    });
  }
}
