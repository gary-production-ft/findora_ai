import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { SessionResponseSchema, type LoginInput, type RegisterInput } from '../schemas/auth';

export function fetchSession(signal?: AbortSignal) {
  return apiRequest('/api/auth/session', {
    schema: SessionResponseSchema,
    signal,
  });
}

export function loginUser(input: LoginInput) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: input,
    schema: SessionResponseSchema,
  });
}

export function registerUser(input: RegisterInput) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: input,
    schema: SessionResponseSchema,
  });
}

export function logoutUser() {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
    schema: z.object({ ok: z.boolean() }),
  });
}
