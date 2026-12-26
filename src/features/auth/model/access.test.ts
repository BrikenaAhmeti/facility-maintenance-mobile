import { getHomeHref, getHomeRoute, isRole, type Role } from './access';
import { getExpiry, readUser } from './session';

const expected: Record<Role, string> = {
  platform_admin: 'admin',
  dispatcher: 'dispatch',
  our_technician: 'tech',
  client_admin: 'client',
  client_user: 'client',
  client_technician: 'tech',
};

it.each(Object.entries(expected))('routes the %s role to %s', (role, route) => {
  if (!isRole(role)) throw new Error('Expected a supported role');
  expect(getHomeRoute(role)).toBe(route);
  expect(getHomeHref(role)).toBe(`/${route}`);
});

it('uses sign-in for guests and rejects unrecognized role values', () => {
  expect(getHomeRoute()).toBe('index');
  expect(getHomeHref()).toBe('/');
  expect(
    readUser({ fullName: 'Test Member', email: 'test@example.test', role: 'owner' }),
  ).toBeNull();
  expect(isRole('constructor')).toBe(false);
});

it('uses the token expiry without extending the access session', () => {
  const now = 1_000_000;
  const payload = btoa(JSON.stringify({ exp: 1_005 })).replace(/=+$/, '');
  expect(getExpiry(`header.${payload}.signature`, now)).toBe(1_005_000);
  expect(getExpiry('unreadable', now)).toBe(now + 900_000);
});
