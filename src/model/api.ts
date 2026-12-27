import { Platform } from 'react-native';
import { createApiClient } from './api-client';

const apiPrefix = '/api/v1';
const localHosts = ['localhost', '127.0.0.1', '10.0.2.2', '[::1]'];
const servicePorts = { identity: 3001, property: 3002, maintenance: 3000, notifications: 3003 };

type Service = keyof typeof servicePorts;
type Overrides = Partial<Record<Service | 'gateway', string>>;

const apiBase = (value: string, development: boolean) => {
  const base = value.replace(/\/+$/, '');
  const origin = base.endsWith(apiPrefix) ? base.slice(0, -apiPrefix.length) : base;
  const match = /^(https?):\/\/(\[[\da-f:.]+\]|[a-z\d][a-z\d.-]*)(?::(\d{1,5}))?$/i.exec(origin);
  if (!match) return null;

  const [, scheme, host, port] = match;
  if (port && (Number(port) < 1 || Number(port) > 65_535)) return null;
  const localHttp = development && host && localHosts.includes(host.toLowerCase());
  if (scheme?.toLowerCase() !== 'https' && !localHttp) return null;
  return `${origin}${apiPrefix}`;
};

export const getApiBases = (platform: string, development: boolean, overrides: Overrides = {}) => {
  const host = platform === 'android' ? '10.0.2.2' : '127.0.0.1';
  const gateway = overrides.gateway?.trim();
  const resolve = (service: Service) => {
    const override = overrides[service]?.trim();
    if (override) return apiBase(override, development);
    if (gateway) return apiBase(gateway, false);
    return development ? `http://${host}:${servicePorts[service]}${apiPrefix}` : null;
  };

  return {
    identity: resolve('identity'),
    property: resolve('property'),
    maintenance: resolve('maintenance'),
    notifications: resolve('notifications'),
  };
};

const bases = getApiBases(Platform.OS, __DEV__, {
  gateway: process.env.EXPO_PUBLIC_API_GATEWAY_URL,
  identity: process.env.EXPO_PUBLIC_IDENTITY_URL,
  property: process.env.EXPO_PUBLIC_PROPERTY_URL,
  maintenance: process.env.EXPO_PUBLIC_MAINTENANCE_URL,
  notifications: process.env.EXPO_PUBLIC_NOTIFICATIONS_URL,
});

export const api = {
  identity: createApiClient(bases.identity),
  property: createApiClient(bases.property),
  maintenance: createApiClient(bases.maintenance),
  notifications: createApiClient(bases.notifications),
};
