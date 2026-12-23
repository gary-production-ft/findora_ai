import { z } from 'zod';
import { appConfig } from '@/lib/config';

export const ApiErrorEnvelopeSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.array(z.string())).optional(),
});

export type ApiErrorCode =
  'OFFLINE' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'INVALID_RESPONSE' | 'NETWORK_ERROR' | (string & {});

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly details?: Record<string, string[]>;

  constructor(params: {
    status: number;
    code: ApiErrorCode;
    message: string;
    details?: Record<string, string[]>;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
  }
}

export function isOfflineError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }
  return error instanceof ApiError && error.code === 'OFFLINE';
}

export function isPermissionDeniedError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 403 || error.code === 'FORBIDDEN');
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.code === 'UNAUTHORIZED');
}

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export interface ApiRequestOptions<TResponse> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  schema: z.ZodType<TResponse>;
}

export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions<TResponse>,
): Promise<TResponse> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ApiError({
      status: 0,
      code: 'OFFLINE',
      message: 'No internet connection detected.',
    });
  }

  const url = `${appConfig.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (options.body !== undefined && !isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers,
      signal: options.signal,
      body:
        options.body === undefined
          ? undefined
          : isFormData
            ? (options.body as FormData)
            : JSON.stringify(options.body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError({
      status: 0,
      code: typeof navigator !== 'undefined' && !navigator.onLine ? 'OFFLINE' : 'NETWORK_ERROR',
      message: 'Unable to reach the server.',
    });
  }

  const rawText = await response.text();
  let parsedBody: unknown = undefined;

  if (rawText.length > 0) {
    try {
      parsedBody = JSON.parse(rawText) as unknown;
    } catch {
      parsedBody = undefined;
    }
  }

  if (!response.ok) {
    const envelope = ApiErrorEnvelopeSchema.safeParse(parsedBody);
    const code: ApiErrorCode = envelope.success
      ? envelope.data.code
      : response.status === 401
        ? 'UNAUTHORIZED'
        : response.status === 403
          ? 'FORBIDDEN'
          : 'HTTP_ERROR';

    if (response.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }

    throw new ApiError({
      status: response.status,
      code,
      message: envelope.success ? envelope.data.message : response.statusText || 'Request failed.',
      details: envelope.success ? envelope.data.details : undefined,
    });
  }

  const validated = options.schema.safeParse(parsedBody);
  if (!validated.success) {
    throw new ApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'Server response did not match the expected contract.',
    });
  }

  return validated.data;
}
