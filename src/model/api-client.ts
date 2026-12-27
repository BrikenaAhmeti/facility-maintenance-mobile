import type { Language } from '@/locales/translations';

type ApiErrorKind =
  | 'configuration'
  | 'http'
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'invalidResponse';

type HttpError = {
  statusCode: number;
  code?: string;
  details: unknown;
};

export class ApiError extends Error {
  readonly statusCode?: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(readonly kind: ApiErrorKind, message: string, http?: HttpError) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = http?.statusCode;
    this.code = http?.code;
    this.details = http?.details;
  }
}

type ApiOptions = Omit<RequestInit, 'credentials'> & {
  language: Language;
  accessToken?: string;
  json?: unknown;
};

const readBody = async (response: Response): Promise<unknown> => {
  if (response.status === 204 || response.status === 205) return;

  const body = await response.text();
  try {
    return JSON.parse(body);
  } catch {
    if (response.ok) throw new ApiError('invalidResponse', 'The response was not JSON');
    return null;
  }
};

const httpError = (statusCode: number, body: unknown) => {
  const fields = body && typeof body === 'object' ? body : {};
  const message =
    'message' in fields && typeof fields.message === 'string' ? fields.message : `HTTP ${statusCode}`;
  return new ApiError('http', message, {
    statusCode,
    code: 'code' in fields && typeof fields.code === 'string' ? fields.code : undefined,
    details: 'details' in fields ? fields.details : null,
  });
};

export const createApiClient = (base: string | null, fetchRequest: typeof fetch = fetch) =>
  async (
    path: `/${string}`,
    { language, accessToken, json, signal, ...options }: ApiOptions,
  ): Promise<unknown> => {
    if (!base) throw new ApiError('configuration', 'The API base URL is missing or invalid');
    if (signal?.aborted) throw new ApiError('cancelled', 'The request was cancelled');

    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    headers.set('Accept-Language', language);
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    if (json !== undefined) headers.set('Content-Type', 'application/json');

    const controller = new AbortController();
    const abort = () => controller.abort();
    let timedOut = false;
    const deadline = setTimeout(() => {
      timedOut = true;
      abort();
    }, 12_000);
    signal?.addEventListener('abort', abort);

    try {
      const response = await fetchRequest(`${base}${path}`, {
        ...options,
        body: json === undefined ? options.body : JSON.stringify(json),
        headers,
        credentials: 'omit',
        signal: controller.signal,
      });
      const body = await readBody(response);
      if (!response.ok) throw httpError(response.status, body);
      return body;
    } catch (error) {
      if (timedOut) throw new ApiError('timeout', 'The request timed out');
      if (controller.signal.aborted) throw new ApiError('cancelled', 'The request was cancelled');
      if (error instanceof ApiError) throw error;
      throw new ApiError('network', 'The API could not be reached');
    } finally {
      clearTimeout(deadline);
      signal?.removeEventListener('abort', abort);
    }
  };
