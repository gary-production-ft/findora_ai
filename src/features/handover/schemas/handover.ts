import { z } from 'zod';

export const HandoverStatusSchema = z.enum([
  'awaiting_qr_scan',
  'awaiting_otp',
  'completed',
  'expired',
  'locked',
]);

export const HandoverViewerRoleSchema = z.enum(['claimant', 'holder', 'admin']);

export const HandoverStateResponseSchema = z.object({
  handover: z.object({
    handoverId: z.string(),
    claimId: z.string(),
    itemTitle: z.string(),
    referenceCode: z.string(),
    campusName: z.string(),
    buildingName: z.string(),
    viewerRole: HandoverViewerRoleSchema,
    status: HandoverStatusSchema,
    qrToken: z.string().optional(),
    qrExpiresAt: z.string().optional(),
    otpCodeForClaimant: z.string().optional(),
    otpExpiresAt: z.string().optional(),
    resendAvailableAt: z.string().optional(),
    attemptsRemaining: z.number().int().nonnegative(),
    maxAttempts: z.number().int().positive(),
    completedAt: z.string().optional(),
    isDemo: z.boolean(),
  }),
});

export const ScanQrInputSchema = z.object({
  qrToken: z.string().trim().min(6, { error: 'validation.qrTokenRequired' }),
  method: z.enum(['camera', 'manual']).default('camera'),
});

export const VerifyOtpInputSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { error: 'validation.otpFormat' }),
});

export type HandoverStatus = z.infer<typeof HandoverStatusSchema>;
export type HandoverViewerRole = z.infer<typeof HandoverViewerRoleSchema>;
export type HandoverStateResponse = z.infer<typeof HandoverStateResponseSchema>;
export type ScanQrInput = z.infer<typeof ScanQrInputSchema>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpInputSchema>;
