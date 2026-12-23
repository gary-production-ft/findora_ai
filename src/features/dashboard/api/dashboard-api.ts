import { apiRequest } from '@/lib/api-client';
import { DashboardOverviewSchema } from '../schemas/dashboard';

export function fetchDashboardOverview(signal?: AbortSignal) {
  return apiRequest('/api/dashboard/overview', {
    schema: DashboardOverviewSchema,
    signal,
  });
}
