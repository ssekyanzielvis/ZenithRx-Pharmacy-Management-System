import type {SupabaseClient, Session} from '@supabase/supabase-js';

/** Let the SDK consume the URL first; explicitly recover an unconsumed implicit callback. */
export async function restoreProviderSession(client: SupabaseClient, href: string): Promise<Session|null> {
  const url = new URL(href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const callback = url.pathname === '/auth/confirm' || hash.has('access_token') || url.searchParams.has('code');
  if (hash.has('error') || url.searchParams.has('error')) {
    throw new Error('The email link was rejected by the identity provider. Request a fresh confirmation email.');
  }
  let {data, error} = await client.auth.getSession();
  if (callback && !data.session && hash.get('access_token') && hash.get('refresh_token')) {
    const restored = await client.auth.setSession({access_token: hash.get('access_token')!, refresh_token: hash.get('refresh_token')!});
    data = restored.data;
    error = restored.error;
  }
  if (error) throw new Error('The identity service could not restore this session. Try signing in with your email and password; request a new link if email verification is still required.');
  if (callback && data.session) {
    const verified = await client.auth.getUser(data.session.access_token);
    if (verified.error || !verified.data.user?.email_confirmed_at) {
      throw new Error('Email verification could not be confirmed with the identity service. Try signing in again.');
    }
    return {...data.session, user: verified.data.user};
  }
  return data.session;
}
