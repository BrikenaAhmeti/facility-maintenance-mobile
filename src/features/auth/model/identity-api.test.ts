import { createApiClient } from '@/model/api-client';
import { createIdentityApi } from './identity-api';

const base = 'https://identity.example.test/api/v1';
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });

it('uses the mobile login and reads the authenticated role from the profile', async () => {
  const request = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  request
    .mockResolvedValueOnce(json({ accessToken: 'access', refreshToken: 'refresh' }))
    .mockResolvedValueOnce(
      json({ role: 'client_admin', fullName: 'Test Member', email: 'test@example.test' }),
    );

  const api = createIdentityApi(createApiClient(base, request));
  expect(await api.signIn(' test@example.test ', 'pass with spaces ', 'sq')).toMatchObject({
    session: { user: { role: 'client_admin' }, accessToken: 'access', refreshToken: 'refresh' },
  });
  const login = request.mock.calls[0];
  const profile = request.mock.calls[1];
  expect(login?.[0]).toBe(`${base}/auth/login`);
  expect(JSON.parse(login?.[1]?.body as string)).toEqual({
    client: 'mobile',
    email: 'test@example.test',
    password: 'pass with spaces ',
  });
  expect(login?.[1]?.credentials).toBe('omit');
  expect(new Headers(login?.[1]?.headers).get('Accept-Language')).toBe('sq');
  expect(profile?.[0]).toBe(`${base}/users/me`);
  expect(new Headers(profile?.[1]?.headers).get('Authorization')).toBe('Bearer access');
});

it.each([
  [401, 'invalidCredentials'],
  [403, 'accountUnavailable'],
  [429, 'tryLater'],
])('maps login status %s to %s', async (status, issue) => {
  const request = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  request.mockResolvedValueOnce(json({}, status));
  expect(
    await createIdentityApi(createApiClient(base, request)).signIn('test@example.test', 'password', 'en'),
  ).toEqual({ issue });
  expect(request).toHaveBeenCalledTimes(1);
});

it('revokes an issued refresh token if the profile has an unsupported role', async () => {
  const request = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  request
    .mockResolvedValueOnce(json({ accessToken: 'access', refreshToken: 'refresh' }))
    .mockResolvedValueOnce(
      json({ role: 'guest', fullName: 'Test Member', email: 'test@example.test' }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 204 }));

  expect(
    await createIdentityApi(createApiClient(base, request)).signIn('test@example.test', 'password', 'en'),
  ).toEqual({
    issue: 'accountUnavailable',
  });
  expect(request.mock.calls[2]?.[0]).toBe(`${base}/auth/logout`);
  expect(JSON.parse(request.mock.calls[2]?.[1]?.body as string)).toEqual({
    client: 'mobile',
    refreshToken: 'refresh',
  });
});

it('lets the user retry after a failed connection without replaying the login automatically', async () => {
  const request = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  request
    .mockRejectedValueOnce(new TypeError('Network request failed'))
    .mockResolvedValueOnce(json({ accessToken: 'access', refreshToken: 'refresh' }))
    .mockResolvedValueOnce(json({ role: 'dispatcher', fullName: 'Dispatcher', email: 'test@example.test' }));

  const api = createIdentityApi(createApiClient(base, request));
  expect(await api.signIn('test@example.test', 'password', 'en')).toEqual({ issue: 'network' });
  expect(request).toHaveBeenCalledTimes(1);
  expect(await api.signIn('test@example.test', 'password', 'sq')).toMatchObject({
    session: { user: { role: 'dispatcher' } },
  });
  expect(new Headers(request.mock.calls[2]?.[1]?.headers).get('Accept-Language')).toBe('sq');
});
