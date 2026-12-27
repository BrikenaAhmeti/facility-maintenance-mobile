import { ApiError, createApiClient } from './api-client';

const base = 'https://property.example.test/api/v1';

it('reads JSON with the active language and the session bearer token', async () => {
  const request = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  request.mockResolvedValueOnce(new Response(JSON.stringify([{ code: 'plumbing' }])));
  await expect(createApiClient(base, request)('/catalog/categories', {
    language: 'sq',
    accessToken: 'access',
  })).resolves.toEqual([{ code: 'plumbing' }]);
  const call = request.mock.calls[0];
  expect(call?.[0]).toBe(`${base}/catalog/categories`);
  expect(call?.[1]?.credentials).toBe('omit');
  expect(new Headers(call?.[1]?.headers).get('Accept-Language')).toBe('sq');
  expect(new Headers(call?.[1]?.headers).get('Authorization')).toBe('Bearer access');
});

it('preserves the status, code and details of an API error', async () => {
  const request = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  request.mockResolvedValueOnce(new Response(JSON.stringify({
    statusCode: 409,
    code: 'NODE_HAS_OPEN_WORK_ORDERS',
    message: 'The node has open work orders',
    details: { count: 2 },
  }), { status: 409 }));
  const promise = createApiClient(base, request)('/nodes/node-id', { method: 'DELETE', language: 'en' });
  await expect(promise).rejects.toBeInstanceOf(ApiError);
  await expect(promise).rejects.toMatchObject({
    kind: 'http',
    statusCode: 409,
    code: 'NODE_HAS_OPEN_WORK_ORDERS',
    message: 'The node has open work orders',
    details: { count: 2 },
  });
});

const waitForAbort: typeof fetch = (_url, options) =>
  new Promise((_resolve, reject) => {
    options?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
  });

it('aborts a request at the deadline and reports a timeout', async () => {
  jest.useFakeTimers();
  try {
    const result = createApiClient(base, waitForAbort)('/nodes', { language: 'en' });
    const check = expect(result).rejects.toMatchObject({ kind: 'timeout' });
    jest.advanceTimersByTime(12_000);
    await check;
  } finally {
    jest.useRealTimers();
  }
});

it('cancels an in-flight read when the caller cancels it', async () => {
  const controller = new AbortController();
  const result = createApiClient(base, waitForAbort)('/nodes', {
    language: 'en',
    signal: controller.signal,
  });
  controller.abort();
  await expect(result).rejects.toMatchObject({ kind: 'cancelled' });
});
