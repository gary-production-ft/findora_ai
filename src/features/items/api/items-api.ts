import { apiRequest } from '@/lib/api-client';
import { TaxonomyLocationsResponseSchema } from '@/lib/schemas/taxonomy';
import { ItemDetailResponseSchema, ItemsListResponseSchema } from '../schemas/items';

export interface ListItemsParams {
  type?: string;
  category?: string;
  campusId?: string;
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export function fetchItems(params: ListItemsParams, signal?: AbortSignal) {
  const search = new URLSearchParams();
  if (params.type && params.type !== 'all') search.set('type', params.type);
  if (params.category && params.category !== 'all') search.set('category', params.category);
  if (params.campusId && params.campusId !== 'all') search.set('campusId', params.campusId);
  if (params.status && params.status !== 'all') search.set('status', params.status);
  if (params.q && params.q.trim().length > 0) search.set('q', params.q.trim());
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));

  const qs = search.toString();
  return apiRequest(`/api/items${qs ? `?${qs}` : ''}`, {
    schema: ItemsListResponseSchema,
    signal,
  });
}

export function fetchItemById(itemId: string, signal?: AbortSignal) {
  return apiRequest(`/api/items/${encodeURIComponent(itemId)}`, {
    schema: ItemDetailResponseSchema,
    signal,
  });
}

export function fetchTaxonomyLocations(signal?: AbortSignal) {
  return apiRequest('/api/taxonomy/locations', {
    schema: TaxonomyLocationsResponseSchema,
    signal,
  });
}
