import { apiRequest } from '@/lib/api-client';
import {
  HandoverStateResponseSchema,
  type ScanQrInput,
  type VerifyOtpInput,
} from '../schemas/handover';

export function fetchHandover(handoverId: string, signal?: AbortSignal) {
  return apiRequest(`/api/handovers/${encodeURIComponent(handoverId)}`, {
    schema: HandoverStateResponseSchema,
    signal,
  });
}

export function scanHandoverQr(handoverId: string, input: ScanQrInput) {
  return apiRequest(`/api/handovers/${encodeURIComponent(handoverId)}/scan-qr`, {
    method: 'POST',
    body: input,
    schema: HandoverStateResponseSchema,
  });
}

export function verifyHandoverOtp(handoverId: string, input: VerifyOtpInput) {
  return apiRequest(`/api/handovers/${encodeURIComponent(handoverId)}/verify-otp`, {
    method: 'POST',
    body: input,
    schema: HandoverStateResponseSchema,
  });
}

export function resendHandoverOtp(handoverId: string) {
  return apiRequest(`/api/handovers/${encodeURIComponent(handoverId)}/resend-otp`, {
    method: 'POST',
    schema: HandoverStateResponseSchema,
  });
}
