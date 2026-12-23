import { apiRequest } from '@/lib/api-client';
import { PublicShowcaseResponseSchema } from '../schemas/showcase';

export function fetchPublicShowcase(signal?: AbortSignal) {
  return apiRequest('/api/public/showcase', {
    schema: PublicShowcaseResponseSchema,
    signal,
  });
}
