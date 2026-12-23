import { http, HttpResponse } from 'msw';

export const publicHandlers = [
  http.get('/api/public/showcase', () => {
    return HttpResponse.json({
      isDemo: true,
      metrics: {
        activeZones: 14,
        medianMatchMinutes: 18,
        verifiedHandoverRatePercent: 94,
        supportedLanguages: 3,
      },
      radarMarkers: [
        {
          id: 'mk-1',
          label: 'Wireless Headphones',
          zone: 'Central Library',
          kind: 'matched',
          xPercent: 54,
          yPercent: 42,
        },
        {
          id: 'mk-2',
          label: 'TI-84 Calculator',
          zone: 'Turing CS Hall',
          kind: 'found',
          xPercent: 28,
          yPercent: 30,
        },
        {
          id: 'mk-3',
          label: 'Brass Keyring',
          zone: 'Student Commons',
          kind: 'lost',
          xPercent: 72,
          yPercent: 68,
        },
        {
          id: 'mk-4',
          label: 'USB-C Hub',
          zone: 'Faraday Block',
          kind: 'found',
          xPercent: 34,
          yPercent: 70,
        },
      ],
    });
  }),
];
