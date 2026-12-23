import { describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { server } from '@/mocks/server';
import {
  ApiError,
  apiRequest,
  isPermissionDeniedError,
  isUnauthorizedError,
  registerUnauthorizedHandler,
} from '@/lib/api-client';
import { HealthResponseSchema } from '@/lib/schemas/system';

describe('apiRequest', () => {
  it('fetches and validates /api/health via MSW', async () => {
    const result = await apiRequest('/api/health', {
      schema: HealthResponseSchema,
    });

    expect(result.status).toBe('ok');
    expect(result.service).toBe('findora-api');
  });

  it('throws INVALID_RESPONSE when response fails Zod schema validation', async () => {
    server.use(
      http.get('/api/health', () => {
        return HttpResponse.json({ status: 'unknown-status' });
      }),
    );

    await expect(
      apiRequest('/api/health', {
        schema: HealthResponseSchema,
      }),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('maps 403 error envelopes and detects permission denied errors', async () => {
    server.use(
      http.get('/api/restricted', () => {
        return HttpResponse.json(
          { code: 'FORBIDDEN', message: 'Moderator access required.' },
          { status: 403 },
        );
      }),
    );

    let caught: unknown;
    try {
      await apiRequest('/api/restricted', { schema: z.object({ ok: z.boolean() }) });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(ApiError);
    expect(isPermissionDeniedError(caught)).toBe(true);
  });

  it('invokes unauthorized handler on 401 responses', async () => {
    const onUnauthorized = vi.fn();
    registerUnauthorizedHandler(onUnauthorized);

    server.use(
      http.get('/api/protected', () => {
        return HttpResponse.json(
          { code: 'UNAUTHORIZED', message: 'Session expired.' },
          { status: 401 },
        );
      }),
    );

    let caught: unknown;
    try {
      await apiRequest('/api/protected', { schema: z.object({ ok: z.boolean() }) });
    } catch (error) {
      caught = error;
    } finally {
      registerUnauthorizedHandler(null);
    }

    expect(isUnauthorizedError(caught)).toBe(true);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});
