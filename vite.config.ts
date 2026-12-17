import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createClient } from '@supabase/supabase-js';

function readLocalEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return out;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function localAdminApiPlugin(): Plugin {
  const SUPER_ADMIN_EMAILS = ['admin@geminifurnishing.ph'];

  return {
    name: 'gemini-local-admin-api',
    configureServer(server) {
      server.middlewares.use('/api/admin/users', async (req, res, next) => {
        if (!req.method || !['GET', 'POST', 'DELETE'].includes(req.method)) {
          return next();
        }

        const env = readLocalEnv();
        const url = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
        const serviceKey =
          env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

        if (!url || !serviceKey) {
          return sendJson(res, 500, {
            success: false,
            error: 'SUPABASE_SERVICE_ROLE_KEY missing in .env.local',
          });
        }

        const authHeader = String(req.headers.authorization || '');
        const token = authHeader.replace(/^Bearer\s+/i, '').trim();
        if (!token) {
          return sendJson(res, 401, { success: false, error: 'Missing authorization token.' });
        }

        const admin = createClient(url, serviceKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });

        const { data: userData, error: userErr } = await admin.auth.getUser(token);
        if (userErr || !userData.user) {
          return sendJson(res, 401, { success: false, error: 'Invalid or expired session.' });
        }

        const callerEmail = (userData.user.email || '').toLowerCase();
        const callerRole = String(userData.user.user_metadata?.role || '').toLowerCase();
        if (callerRole !== 'super_admin' && !SUPER_ADMIN_EMAILS.includes(callerEmail)) {
          return sendJson(res, 403, {
            success: false,
            error: 'Super Admin access required.',
          });
        }

        if (req.method === 'GET') {
          const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
          if (error) return sendJson(res, 400, { success: false, error: error.message });

          const users = (data.users || [])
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
                branch:
                  meta.branch || (role === 'super_admin' ? 'All Branches (HQ)' : 'Abulug Branch'),
                role,
                createdAt: u.created_at,
                lastSignInAt: u.last_sign_in_at || null,
              };
            });

          return sendJson(res, 200, { success: true, users });
        }

        if (req.method === 'POST') {
          const body = await readJsonBody(req);
          const email = String(body.email || '').trim().toLowerCase();
          const password = String(body.password || '').trim();
          const fullName = String(body.fullName || '').trim();
          const branch = String(body.branch || 'Abulug Branch').trim();
          const role = body.role === 'super_admin' ? 'super_admin' : 'branch_staff';

          if (!email || !email.includes('@')) {
            return sendJson(res, 400, { success: false, error: 'Valid email is required.' });
          }
          if (password.length < 6) {
            return sendJson(res, 400, {
              success: false,
              error: 'Password must be at least 6 characters.',
            });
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

          if (error) return sendJson(res, 400, { success: false, error: error.message });
          return sendJson(res, 201, { success: true, user: data.user });
        }

        if (req.method === 'DELETE') {
          const body = await readJsonBody(req);
          const userId = String(body.userId || '').trim();
          if (!userId) return sendJson(res, 400, { success: false, error: 'userId required.' });
          if (userId === userData.user.id) {
            return sendJson(res, 400, {
              success: false,
              error: 'Cannot delete your own active Super Admin account.',
            });
          }
          const { error } = await admin.auth.admin.deleteUser(userId);
          if (error) return sendJson(res, 400, { success: false, error: error.message });
          return sendJson(res, 200, { success: true });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localAdminApiPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
