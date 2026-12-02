import { createClient, type User } from '@supabase/supabase-js';

export const STAFF_RANKS = ['Pharmacy Owner', 'Supervising Pharmacist', 'Assistant Pharmacist', 'Pharmacy Technician', 'Intern Pharmacist', 'POS Cashier / Dispenser', 'Store & Inventory Manager', 'Finance & Claims Officer', 'External Auditor (NDA)'] as const;
export interface AccessGrant {
  version: number;
  role: 'staff' | 'quantum_admin' | 'platform_admin';
  tenant_id?: string;
  rank_role: string;
  active: boolean;
  expires_at?: string;
  domain_scope?: 'FINANCE' | 'INVENTORY' | 'CLINICAL_OVERSIGHT' | 'SECURITY_COMPLIANCE' | 'FULL_PLATFORM';
  permissions?: string[];
}
export function trustedGrant(user: User | null): AccessGrant | null {
  const g = user?.app_metadata?.zenithrx as AccessGrant | undefined;
  if (!user?.email_confirmed_at || (user.banned_until && Date.parse(user.banned_until) > Date.now()) || !g || g.active !== true || !Number.isInteger(g.version) || g.version < 1) return null;
  if (g.expires_at && (!Number.isFinite(Date.parse(g.expires_at)) || Date.parse(g.expires_at) <= Date.now())) return null;
  if (g.role === 'quantum_admin' && g.rank_role === 'Super Admin') return g;
  if (g.role === 'platform_admin' && ['Domain Admin','Admin Collaborator'].includes(g.rank_role) && typeof g.domain_scope === 'string' && Array.isArray(g.permissions)) return g;
  if (g.role === 'staff' && STAFF_RANKS.includes(g.rank_role as any) && typeof g.tenant_id === 'string' && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(g.tenant_id)) return g;
  return null;
}
export interface IdentityProvider {
  verify(token: string): Promise<User | null>;
  getUser(id: string): Promise<User | null>;
  password(email: string, password: string): Promise<User | null>;
  setGrant(id: string, grant: AccessGrant): Promise<void>;
}
function client() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Identity provider unavailable');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
export const supabaseIdentity: IdentityProvider = {
  async verify(token) { const {data,error}=await client().auth.getUser(token); return error ? null : data.user; },
  async getUser(id) { const {data,error}=await client().auth.admin.getUserById(id); return error ? null : data.user; },
  async password(email,password) { const {data,error}=await client().auth.signInWithPassword({email,password}); return error ? null : data.user; },
  async setGrant(id, grant) {
    const sb=client();
    const {data,error}=await sb.auth.admin.getUserById(id);
    if(error || !data.user) throw new Error('Account not found');
    const result=await sb.auth.admin.updateUserById(id,{app_metadata:{...data.user.app_metadata,zenithrx:grant}});
    if(result.error) throw new Error('Could not update access grant');
  },
};
