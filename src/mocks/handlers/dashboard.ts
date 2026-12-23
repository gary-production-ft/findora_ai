import { http, HttpResponse } from 'msw';
import { demoDb } from '@/mocks/db';

export const dashboardHandlers = [
  http.get('/api/dashboard/overview', () => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to load your dashboard.' },
        { status: 401 },
      );
    }

    const mine = demoDb.items.filter((item) => item.reporterId === demoDb.currentUserId);
    const activeCount = mine.filter((item) => item.status !== 'withdrawn').length;
    const matchedCount = mine.filter((item) => item.status === 'matched').length;
    const claimedCount = mine.filter((item) => item.status === 'claimed').length;
    const recoveredCount = mine.filter((item) => item.status === 'recovered').length;

    return HttpResponse.json({
      kpis: {
        myReports: activeCount,
        potentialMatches: matchedCount > 0 ? matchedCount + 1 : 0,
        pendingClaims: claimedCount,
        recoveredItems: recoveredCount,
      },
      recentMatches: [
        {
          matchId: 'match-301',
          lostReferenceCode: 'FND-L-101',
          foundItemTitle: 'Noise-Cancelling Headphones (Charcoal Case)',
          campusName: 'Central Library Complex',
          rankingScore: 86,
          status: 'suggested',
          observedAt: '2026-12-21T16:10:00.000Z',
          isDemo: true,
        },
      ],
      isDemo: true,
    });
  }),
];
