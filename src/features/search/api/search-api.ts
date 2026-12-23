import { apiRequest } from '@/lib/api-client';
import { SearchSuggestionsResponseSchema, SmartSearchResponseSchema } from '../schemas/search';

export interface SmartSearchParams {
  q?: string;
  type?: string;
  category?: string;
  campusId?: string;
  buildingId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export function fetchSmartSearch(params: SmartSearchParams, signal?: AbortSignal) {
  const search = new URLSearchParams();
  if (params.q && params.q.trim().length > 0) search.set('q', params.q.trim());
  if (params.type && params.type !== 'all') search.set('type', params.type);
  if (params.category && params.category !== 'all') search.set('category', params.category);
  if (params.campusId && params.campusId !== 'all') search.set('campusId', params.campusId);
  if (params.buildingId && params.buildingId !== 'all') search.set('buildingId', params.buildingId);
  if (params.dateFrom) search.set('dateFrom', params.dateFrom);
  if (params.dateTo) search.set('dateTo', params.dateTo);
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));

  const qs = search.toString();
  return apiRequest(`/api/search${qs ? `?${qs}` : ''}`, {
    schema: SmartSearchResponseSchema,
    signal,
  });
}

export function fetchSearchSuggestions(q: string, signal?: AbortSignal) {
  const search = new URLSearchParams();
  if (q.trim().length > 0) search.set('q', q.trim());
  const qs = search.toString();
  return apiRequest(`/api/search/suggestions${qs ? `?${qs}` : ''}`, {
    schema: SearchSuggestionsResponseSchema,
    signal,
  });
}
