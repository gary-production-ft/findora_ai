import { apiRequest } from '@/lib/api-client';
import {
  AiJobResponseSchema,
  MatchDetailResponseSchema,
  MatchesListResponseSchema,
} from '../schemas/matches';

export function enqueueAiJob(reportId: string) {
  return apiRequest(`/api/reports/${encodeURIComponent(reportId)}/ai-jobs`, {
    method: 'POST',
    schema: AiJobResponseSchema,
  });
}

export function fetchAiJobStatus(jobId: string, signal?: AbortSignal) {
  return apiRequest(`/api/ai-jobs/${encodeURIComponent(jobId)}`, {
    schema: AiJobResponseSchema,
    signal,
  });
}

export function fetchMatches(
  params?: { reportId?: string; status?: string; page?: number; pageSize?: number },
  signal?: AbortSignal,
) {
  const search = new URLSearchParams();
  if (params?.reportId) search.set('reportId', params.reportId);
  if (params?.status && params.status !== 'all') search.set('status', params.status);
  if (params?.page) search.set('page', String(params.page));
  if (params?.pageSize) search.set('pageSize', String(params.pageSize));
  const qs = search.toString();

  return apiRequest(`/api/matches${qs ? `?${qs}` : ''}`, {
    schema: MatchesListResponseSchema,
    signal,
  });
}

export function fetchMatchById(matchId: string, signal?: AbortSignal) {
  return apiRequest(`/api/matches/${encodeURIComponent(matchId)}`, {
    schema: MatchDetailResponseSchema,
    signal,
  });
}
