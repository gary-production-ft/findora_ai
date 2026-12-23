import { http, HttpResponse } from 'msw';

export const systemHandlers = [
  http.get('/api/health', () => {
    return HttpResponse.json({
      status: 'ok',
      service: 'findora-api',
      environment: 'demo',
      timestamp: new Date().toISOString(),
    });
  }),
];
