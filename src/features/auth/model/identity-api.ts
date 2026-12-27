import type { Language } from '@/locales/translations';
import { api } from '@/model/api';
import { ApiError, type createApiClient } from '@/model/api-client';
import { getExpiry, readTokens, readUser, type LoginIssue, type LoginResult } from './session';

const loginIssue = (error: unknown, readingProfile = false): LoginIssue => {
  if (!(error instanceof ApiError)) return 'unavailable';
  if (error.kind === 'configuration') return 'notConfigured';
  if (error.kind === 'network' || error.kind === 'timeout') return error.kind;
  if (error.statusCode === 401 && !readingProfile) return 'invalidCredentials';
  if (
    error.statusCode === 401 ||
    error.statusCode === 403 ||
    (readingProfile && error.kind === 'invalidResponse')
  ) {
    return 'accountUnavailable';
  }
  if (error.statusCode === 429 && !readingProfile) return 'tryLater';
  return 'unavailable';
};

export const createIdentityApi = (request: ReturnType<typeof createApiClient>) => {
  const getProfile = async (accessToken: string, language: Language, signal?: AbortSignal) => {
    const user = readUser(await request('/users/me', { accessToken, language, signal }));
    if (!user) throw new ApiError('invalidResponse', 'The account profile is incomplete');
    return user;
  };

  const signOut = async (refreshToken: string, language: Language) => {
    await request('/auth/logout', {
      method: 'POST',
      language,
      json: { client: 'mobile', refreshToken },
    });
  };

  const signIn = async (email: string, password: string, language: Language): Promise<LoginResult> => {
    try {
      const tokens = readTokens(
        await request('/auth/login', {
          method: 'POST',
          language,
          json: { client: 'mobile', email: email.trim(), password },
        }),
      );
      if (!tokens) return { issue: 'unavailable' };

      try {
        const user = await getProfile(tokens.accessToken, language);
        return {
          session: { ...tokens, user, expiresAt: getExpiry(tokens.accessToken) },
        };
      } catch (error) {
        void signOut(tokens.refreshToken, language).catch(() => undefined);
        return { issue: loginIssue(error, true) };
      }
    } catch (error) {
      return { issue: loginIssue(error) };
    }
  };

  return { signIn, signOut, getProfile };
};

export const identityApi = createIdentityApi(api.identity);
