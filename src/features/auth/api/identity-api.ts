import type { Language } from '@/locales/translations';
import {
  getExpiry,
  readTokens,
  readUser,
  type LoginIssue,
  type LoginResult,
} from '../model/session';

const localHosts = ['localhost', '127.0.0.1', '10.0.2.2', '[::1]'];

export const getIdentityBase = (value: string | undefined, development: boolean) => {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    const localHttp = development && url.protocol === 'http:' && localHosts.includes(url.hostname);
    if (
      (url.protocol !== 'https:' && !localHttp) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    return url.href.replace(/\/+$/, '');
  } catch {
    return null;
  }
};

const loginIssue = (status: number): LoginIssue => {
  if (status === 401) return 'invalidCredentials';
  if (status === 403) return 'accountUnavailable';
  if (status === 429) return 'tryLater';
  return 'unavailable';
};

export const createIdentityApi = (base: string | null, fetchRequest: typeof fetch = fetch) => {
  const request = async (path: string, language: Language, options?: RequestInit) => {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 12_000);
    const headers = new Headers(options?.headers);
    headers.set('Accept-Language', language);
    try {
      return await fetchRequest(`${base}${path}`, {
        ...options,
        headers,
        credentials: 'omit',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(deadline);
    }
  };

  const signOut = async (refreshToken: string, language: Language) => {
    if (!base) return;
    await request('/auth/logout', language, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client: 'mobile', refreshToken }),
    });
  };

  const signIn = async (
    email: string,
    password: string,
    language: Language,
  ): Promise<LoginResult> => {
    if (!base) return { issue: 'notConfigured' };

    try {
      const login = await request('/auth/login', language, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client: 'mobile', email: email.trim(), password }),
      });
      if (!login.ok) return { issue: loginIssue(login.status) };

      const tokens = readTokens(await login.json());
      if (!tokens) return { issue: 'unavailable' };

      const profile = await request('/users/me', language, {
        headers: { Authorization: `Bearer ${tokens.accessToken}` },
      }).catch(() => null);
      const user = profile?.ok ? readUser(await profile.json().catch(() => null)) : null;
      if (!user) {
        void signOut(tokens.refreshToken, language).catch(() => undefined);
        const restricted = profile?.ok || profile?.status === 401 || profile?.status === 403;
        return { issue: restricted ? 'accountUnavailable' : 'unavailable' };
      }

      return {
        session: {
          user,
          refreshToken: tokens.refreshToken,
          expiresAt: getExpiry(tokens.accessToken),
        },
      };
    } catch {
      return { issue: 'unavailable' };
    }
  };

  return { signIn, signOut };
};

export const identityApi = createIdentityApi(
  getIdentityBase(process.env.EXPO_PUBLIC_IDENTITY_URL, __DEV__),
);
