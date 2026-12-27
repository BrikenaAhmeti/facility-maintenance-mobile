import { getApiBases } from './api';

it.each([
  ['android', '10.0.2.2'],
  ['ios', '127.0.0.1'],
])('uses the host and service ports for a %s development client', (platform, host) => {
  expect(getApiBases(platform, true)).toEqual({
    identity: `http://${host}:3001/api/v1`,
    property: `http://${host}:3002/api/v1`,
    maintenance: `http://${host}:3000/api/v1`,
    notifications: `http://${host}:3003/api/v1`,
  });
});

it('routes through an HTTPS gateway with an explicit override for one service', () => {
  expect(getApiBases('android', false, {
    gateway: ' https://gateway.example.test/api/v1/ ',
    identity: 'https://identity.example.test',
  })).toEqual({
    identity: 'https://identity.example.test/api/v1',
    property: 'https://gateway.example.test/api/v1',
    maintenance: 'https://gateway.example.test/api/v1',
    notifications: 'https://gateway.example.test/api/v1',
  });
});

it.each([
  'http://property.example.test/api/v1',
  'https://user:pass@property.example.test/api/v1',
  'https://property.example.test/api/property',
  'https://property.example.test/api/v1?token=private',
])('rejects an unsupported service base even in development', (property) => {
  expect(getApiBases('ios', true, { property }).property).toBeNull();
});

it('requires HTTPS outside local development and on a gateway', () => {
  expect(getApiBases('ios', true, { identity: 'http://[::1]:3001' }).identity)
    .toBe('http://[::1]:3001/api/v1');
  expect(getApiBases('ios', false, { identity: 'http://localhost:3001' }).identity).toBeNull();
  expect(getApiBases('ios', false).maintenance).toBeNull();
  expect(getApiBases('ios', true, { gateway: 'http://localhost:3001' }).identity).toBeNull();
});
