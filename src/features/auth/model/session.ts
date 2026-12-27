import { isRole, type Role } from './access';

export type User = {
  fullName: string;
  email: string;
  role: Role;
};

export type Session = {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

export type LoginIssue =
  | 'invalidCredentials'
  | 'accountUnavailable'
  | 'tryLater'
  | 'network'
  | 'timeout'
  | 'unavailable'
  | 'notConfigured';

export type LoginResult = { session: Session } | { issue: LoginIssue };

export const readUser = (data: unknown): User | null => {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('fullName' in data) ||
    typeof data.fullName !== 'string' ||
    !('email' in data) ||
    typeof data.email !== 'string' ||
    !('role' in data) ||
    !isRole(data.role)
  ) {
    return null;
  }

  return { fullName: data.fullName, email: data.email, role: data.role };
};

export const readTokens = (data: unknown) => {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('accessToken' in data) ||
    typeof data.accessToken !== 'string' ||
    !data.accessToken ||
    !('refreshToken' in data) ||
    typeof data.refreshToken !== 'string' ||
    !data.refreshToken
  ) {
    return null;
  }

  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
};

export const getExpiry = (token: string, now = Date.now()) => {
  const fallback = now + 15 * 60 * 1000;
  const payload = token.split('.')[1];
  if (!payload) return fallback;
  try {
    const value: unknown = JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/')));
    if (
      typeof value === 'object' &&
      value !== null &&
      'exp' in value &&
      typeof value.exp === 'number' &&
      Number.isFinite(value.exp)
    ) {
      return Math.min(value.exp * 1000, fallback);
    }
  } catch {
    return fallback;
  }
  return fallback;
};
