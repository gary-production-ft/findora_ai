import { http, HttpResponse } from 'msw';
import { DEMO_CAMPUSES, DEMO_CATEGORIES } from '@/mocks/db';

export const taxonomyHandlers = [
  http.get('/api/taxonomy/locations', () => {
    return HttpResponse.json({
      campuses: DEMO_CAMPUSES,
      categories: DEMO_CATEGORIES,
    });
  }),
];
