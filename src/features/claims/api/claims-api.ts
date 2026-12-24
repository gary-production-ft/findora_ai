import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import {
  ClaimMutationResponseSchema,
  ClaimsListResponseSchema,
  RecoveryHistoryResponseSchema,
  type CreateClaimInput,
} from '../schemas/claims';

const ClaimUploadResponseSchema = z.object({
  assetId: z.string(),
  url: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
});

export function fetchClaims(signal?: AbortSignal) {
  return apiRequest('/api/claims', {
    schema: ClaimsListResponseSchema,
    signal,
  });
}

export function submitClaim(input: CreateClaimInput, idempotencyKey: string) {
  return apiRequest('/api/claims', {
    method: 'POST',
    body: input,
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    schema: ClaimMutationResponseSchema,
  });
}

export function cancelClaim(claimId: string) {
  return apiRequest(`/api/claims/${encodeURIComponent(claimId)}/cancel`, {
    method: 'POST',
    schema: ClaimMutationResponseSchema,
  });
}

export function uploadClaimEvidence(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest('/api/uploads', {
    method: 'POST',
    body: formData,
    schema: ClaimUploadResponseSchema,
  });
}

export function fetchRecoveryHistory(signal?: AbortSignal) {
  return apiRequest('/api/recovery-history', {
    schema: RecoveryHistoryResponseSchema,
    signal,
  });
}
