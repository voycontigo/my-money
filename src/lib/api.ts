// Cliente de la API propia (sustituye a Supabase).
const TOKEN_KEY = 'mm_token';
const USER_KEY = 'mm_user';
const SERVER_KEY = 'mm_server_url';

export interface SessionUser { id: string; email: string }
export interface Session { user: SessionUser; householdId: string }

const isNative = () =>
  typeof window !== 'undefined' && !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();

export const needsServerUrl = () => isNative();
export const getServerUrl = () => localStorage.getItem(SERVER_KEY) || '';
export const setServerUrl = (url: string) => {
  const clean = url.trim().replace(/\/+$/, '');
  if (clean) localStorage.setItem(SERVER_KEY, /^https?:\/\//.test(clean) ? clean : `http://${clean}`);
  else localStorage.removeItem(SERVER_KEY);
};

const base = () => (isNative() ? getServerUrl() : '') + '/api';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

type Listener = (session: Session | null) => void;
const listeners = new Set<Listener>();

function readSession(): Session | null {
  const t = getToken();
  const raw = localStorage.getItem(USER_KEY);
  if (!t || !raw) return null;
  try { return JSON.parse(raw) as Session; } catch { return null; }
}
function setSession(token: string | null, session: Session | null) {
  if (token && session) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
  listeners.forEach(l => l(session));
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  let res: Response;
  try {
    res = await fetch(base() + path, { ...init, headers: { ...headers, ...(init.headers as Record<string, string>) } });
  } catch {
    throw new Error('No se puede conectar con el servidor');
  }
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && t && !path.startsWith('/auth/')) setSession(null, null);
  if (!res.ok) throw new Error(body.error || `Error ${res.status}`);
  return body as T;
}

export const auth = {
  getSession: (): Session | null => readSession(),
  onChange(cb: Listener) {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  },
  async signIn(email: string, password: string) {
    const r = await request<{ token: string; user: SessionUser; householdId: string }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    });
    setSession(r.token, { user: r.user, householdId: r.householdId });
  },
  async signUp(email: string, password: string, inviteCode?: string) {
    const r = await request<{ token: string; user: SessionUser; householdId: string }>('/auth/register', {
      method: 'POST', body: JSON.stringify({ email, password, inviteCode }),
    });
    setSession(r.token, { user: r.user, householdId: r.householdId });
  },
  signOut() { setSession(null, null); },
};

export const financeApi = {
  load: () => request<{ finance_data: Record<string, unknown> }>('/finance'),
  save: (finance_data: unknown, keepalive = false) =>
    request<{ ok: boolean }>('/finance', { method: 'PUT', body: JSON.stringify({ finance_data }), keepalive }),
};
