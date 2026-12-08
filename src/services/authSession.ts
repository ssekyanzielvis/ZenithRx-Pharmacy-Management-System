/**
 * authSession.ts — API session token handling (client)
 * ---------------------------------------------------------------------------
 * Holds the signed token issued by the server (patient / staff / quantum_admin)
 * and attaches it to every same-origin `/api/*` request.
 * The token is the only credential: profile JSON in storage is display-only and
 * grants nothing, so editing it in dev-tools cannot elevate access.
 */
export type SessionRole = 'patient' | 'staff' | 'quantum_admin' | 'platform_admin';

const API_BASE = String((import.meta as any).env?.VITE_API_BASE ?? '').replace(/\/+$/, '');
export function apiUrl(path: string): string {
  return /^https?:\/\//i.test(path) || !API_BASE ? path : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

const TOKEN_KEY = 'zenithrx__auth_token'; // `zenithrx__` prefix → never synced to the hub
let verifiedSession: {sub:string;role:SessionRole;exp:number;token:string} | null = null;
const ROLE_KEY = 'zenithrx__auth_role';
export const AUTH_CHANGE_EVENT = 'zenithrx:auth-change';

/** Admin sessions live only for the tab; patient/staff persist across reloads. */
function storageFor(role: SessionRole): Storage {
  return role === 'quantum_admin' || role === 'platform_admin' ? sessionStorage : localStorage;
}

export function setAuthToken(token: string, role: SessionRole) {
  const previous=sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  if(!previous || decode(previous)?.sub!==decode(token)?.sub) clearAuthToken(false);
  verifiedSession = null;
  for (const storage of [localStorage,sessionStorage]) {storage.removeItem(TOKEN_KEY);storage.removeItem(ROLE_KEY);}
  storageFor(role).setItem(TOKEN_KEY, token);
  storageFor(role).setItem(ROLE_KEY, role);
  window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT));
}

export function clearAuthToken(notify = true) {
  verifiedSession = null;
  for (const s of [localStorage, sessionStorage]) {
    for (let i=s.length-1;i>=0;i--) { const key=s.key(i); if(key?.startsWith('zenithrx_') && !/theme/.test(key)) s.removeItem(key); }
    s.removeItem(TOKEN_KEY);
    s.removeItem(ROLE_KEY);
  }
  if (notify) window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT));
}

function decode(token: string): { exp: number; sub?:string } | null {
  try {
    return JSON.parse(atob(token.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}

/** Current token, or null if absent/expired (expired tokens are purged). */
export function getAuthToken(): string | null {
  const token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const claims = decode(token);
  if (!claims || !Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now()) {
    clearAuthToken();
    return null;
  }
  return token;
}

export function getAuthRole(): SessionRole | null {
  const token=getAuthToken();
  return token && verifiedSession?.token===token && verifiedSession.exp*1000>Date.now()?verifiedSession.role:null;
}
export async function validateAuthSession() {
  const token=getAuthToken(); if(!token)return null;
  try {
    const res=await fetch(apiUrl('/api/auth/me'),{headers:{Authorization:'Bearer '+token},cache:'no-store'});
    const data=await res.json();
    if(getAuthToken()!==token)return null;
    if(!res.ok || !data.claims || !['staff','patient','quantum_admin','platform_admin'].includes(data.claims.role)) {clearAuthToken();return null;}
    verifiedSession={...data.claims,token};
    window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT));
    return data.claims;
  } catch {verifiedSession=null;return null;}
}

let installed = false;
/** Wrap fetch so same-origin /api calls carry the bearer token automatically. */
export function installAuthFetch() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  void validateAuthSession();
  setInterval(()=>{void validateAuthSession();},60000);
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const isRelativeApi = url.startsWith('/api/');
      const isAbsoluteApi = url.startsWith(`${location.origin}/api/`) || (API_BASE && url.startsWith(`${API_BASE}/api/`));
      const isApi = isRelativeApi || isAbsoluteApi;
      const resolvedUrl = isRelativeApi ? apiUrl(url) : url;
      const token = getAuthToken();
      if (isApi) {
        const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
        if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
        const resolvedInput = resolvedUrl !== url ? resolvedUrl : input;
        return nativeFetch(resolvedInput, { ...init, headers }).then((res) => {
          if (res.status === 401 && !url.includes('/api/auth/')) clearAuthToken();
          return res;
        });
      }
    } catch {
      /* fall through to plain fetch */
    }
    return nativeFetch(input, init);
  };
}

export async function postJson<T = any>(url: string, body: unknown): Promise<{ ok: boolean; status: number; data: T; contentType: string }> {
  try {
    const res = await fetch(apiUrl(url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const contentType = res.headers.get('content-type') || '';
    let data: any = {};
    if (contentType.includes('application/json')) {
      try {
        data = await res.json();
      } catch {
        data = {};
      }
    }
    const hasJsonData = Object.keys(data).length > 0;
    return { ok: res.ok && hasJsonData, status: res.status, data, contentType };
  } catch {
    return { ok: false, status: 0, data: {} as any, contentType: '' };
  }
}
