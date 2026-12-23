import { z } from 'zod';

export const RecentMatchSummarySchema = z.object({
  matchId: z.string(),
  lostReferenceCode: z.string(),
  foundItemTitle: z.string(),
  campusName: z.string(),
  rankingScore: z.number().min(0).max(100),
  status: z.enum(['suggested', 'reviewing', 'claimed']),
  observedAt: z.string(),
  isDemo: z.boolean(),
});

export const DashboardOverviewSchema = z.object({
  kpis: z.object({
    myReports: z.number().int().nonnegative(),
    potentialMatches: z.number().int().nonnegative(),
    pendingClaims: z.number().int().nonnegative(),
    recoveredItems: z.number().int().nonnegative(),
  }),
  recentMatches: z.array(RecentMatchSummarySchema),
  isDemo: z.boolean(),
});

export type RecentMatchSummary = z.infer<typeof RecentMatchSummarySchema>;
export type DashboardOverview = z.infer<typeof DashboardOverviewSchema>;
