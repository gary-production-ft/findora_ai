import { z } from 'zod';
import { PublicItemSchema } from '@/features/items';

export const AiJobStatusSchema = z.enum(['queued', 'processing', 'done', 'failed']);

export const AiJobResponseSchema = z.object({
  jobId: z.string(),
  reportId: z.string(),
  status: AiJobStatusSchema,
  matchCount: z.number().int().nonnegative(),
  errorMessage: z.string().optional(),
  createdAt: z.string(),
});

export const MatchSignalsSchema = z.object({
  imageSimilarity: z.number().min(0).max(100),
  textRelevance: z.number().min(0).max(100),
  locationCompatibility: z.number().min(0).max(100),
  temporalProximity: z.number().min(0).max(100),
});

export const MatchStatusSchema = z.enum(['suggested', 'reviewing', 'claimed', 'dismissed']);

export const MatchCardItemSchema = z.object({
  matchId: z.string(),
  lostReportId: z.string(),
  foundItemId: z.string(),
  foundItem: PublicItemSchema,
  rankingScore: z.number().min(0).max(100),
  signals: MatchSignalsSchema,
  status: MatchStatusSchema,
  isDemo: z.boolean(),
});

export const MatchesListResponseSchema = z.object({
  matches: z.array(MatchCardItemSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});

export const MatchExplanationSignalSchema = z.object({
  channel: z.enum(['image', 'text', 'spatial', 'temporal']),
  score: z.number().min(0).max(100),
  summary: z.string(),
});

export const MatchOwnershipQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
});

export const MatchDetailResponseSchema = z.object({
  match: z.object({
    matchId: z.string(),
    rankingScore: z.number().min(0).max(100),
    status: MatchStatusSchema,
    distanceMeters: z.number().nonnegative(),
    lostItem: PublicItemSchema,
    foundItem: PublicItemSchema,
    signals: MatchSignalsSchema,
    signalExplanations: z.array(MatchExplanationSignalSchema),
    ownershipQuestions: z.array(MatchOwnershipQuestionSchema).default([]),
    isDemo: z.boolean(),
  }),
});

export type AiJobStatus = z.infer<typeof AiJobStatusSchema>;
export type AiJobResponse = z.infer<typeof AiJobResponseSchema>;
export type MatchSignals = z.infer<typeof MatchSignalsSchema>;
export type MatchStatus = z.infer<typeof MatchStatusSchema>;
export type MatchCardItem = z.infer<typeof MatchCardItemSchema>;
export type MatchesListResponse = z.infer<typeof MatchesListResponseSchema>;
export type MatchDetailResponse = z.infer<typeof MatchDetailResponseSchema>;
export type MatchExplanationSignal = z.infer<typeof MatchExplanationSignalSchema>;
