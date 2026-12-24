import { z } from 'zod';

export const CLAIM_STATES = [
  'submitted',
  'checking',
  'under_review',
  'approved',
  'rejected',
  'handover_scheduled',
  'verifying',
  'completed',
  'cancelled',
  'expired',
  'disputed',
] as const;

export const ClaimStatusSchema = z.enum(CLAIM_STATES);
export type ClaimStatus = z.infer<typeof ClaimStatusSchema>;

export const ClaimAnswerInputSchema = z.object({
  questionId: z.string(),
  answer: z
    .string()
    .trim()
    .min(2, { error: 'validation.claimAnswerMin' })
    .max(300, { error: 'validation.claimAnswerMax' }),
});

export const CreateClaimInputSchema = z.object({
  matchId: z.string().min(1),
  answers: z.array(ClaimAnswerInputSchema).min(1),
  evidenceUrls: z.array(z.string()).max(2, { error: 'validation.evidenceMax' }),
});

export const ClaimTimelineEventSchema = z.object({
  id: z.string(),
  status: ClaimStatusSchema,
  note: z.string(),
  actorRole: z.enum(['student', 'moderator', 'system']),
  timestamp: z.string(),
});

export const ClaimRecordSchema = z.object({
  claimId: z.string(),
  matchId: z.string(),
  itemTitle: z.string(),
  itemReferenceCode: z.string(),
  campusName: z.string(),
  buildingName: z.string(),
  status: ClaimStatusSchema,
  handoverId: z.string().optional(),
  decisionReason: z.string().optional(),
  evidenceUrls: z.array(z.string()),
  timeline: z.array(ClaimTimelineEventSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
  isDemo: z.boolean(),
});

export const ClaimsListResponseSchema = z.object({
  claims: z.array(ClaimRecordSchema),
});

export const ClaimMutationResponseSchema = z.object({
  claim: ClaimRecordSchema,
});

export const RecoveryHistoryItemSchema = z.object({
  recoveryId: z.string(),
  claimId: z.string(),
  handoverId: z.string(),
  itemTitle: z.string(),
  referenceCode: z.string(),
  campusName: z.string(),
  buildingName: z.string(),
  completedAt: z.string(),
  verificationMethod: z.enum(['qr_and_otp', 'manual_token_and_otp']),
  isDemo: z.boolean(),
});

export const RecoveryHistoryResponseSchema = z.object({
  recoveries: z.array(RecoveryHistoryItemSchema),
});

export type ClaimAnswerInput = z.infer<typeof ClaimAnswerInputSchema>;
export type CreateClaimInput = z.infer<typeof CreateClaimInputSchema>;
export type ClaimTimelineEvent = z.infer<typeof ClaimTimelineEventSchema>;
export type ClaimRecord = z.infer<typeof ClaimRecordSchema>;
export type ClaimsListResponse = z.infer<typeof ClaimsListResponseSchema>;
export type ClaimMutationResponse = z.infer<typeof ClaimMutationResponseSchema>;
export type RecoveryHistoryItem = z.infer<typeof RecoveryHistoryItemSchema>;
export type RecoveryHistoryResponse = z.infer<typeof RecoveryHistoryResponseSchema>;
