import { http, HttpResponse } from 'msw';
import { demoDb, toPublicItem, type DemoAiJobRecord } from '@/mocks/db';

export const matchesHandlers = [
  http.post('/api/reports/:id/ai-jobs', ({ params }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const reportId = String(params['id'] ?? '');
    const report = demoDb.items.find((item) => item.id === reportId);
    if (!report) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Report not found.' },
        { status: 404 },
      );
    }

    const job: DemoAiJobRecord = {
      jobId: `aijob-${String(demoDb.aiJobs.size + 1)}-${String(Date.now())}`,
      reportId,
      status: 'queued',
      pollCount: 0,
      matchCount: 0,
      createdAt: new Date().toISOString(),
    };
    demoDb.aiJobs.set(job.jobId, job);

    return HttpResponse.json(
      {
        jobId: job.jobId,
        reportId: job.reportId,
        status: job.status,
        matchCount: job.matchCount,
        createdAt: job.createdAt,
      },
      { status: 202 },
    );
  }),

  http.get('/api/ai-jobs/:jobId', ({ params }) => {
    const job = demoDb.aiJobs.get(String(params['jobId'] ?? ''));
    if (!job) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'AI job not found.' },
        { status: 404 },
      );
    }

    job.pollCount += 1;
    if (job.status === 'queued' && job.pollCount >= 1) {
      job.status = 'processing';
    } else if (job.status === 'processing' && job.pollCount >= 2) {
      job.status = 'done';
      job.matchCount = demoDb.matches.length;
    }

    return HttpResponse.json({
      jobId: job.jobId,
      reportId: job.reportId,
      status: job.status,
      matchCount: job.matchCount,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt,
    });
  }),

  http.get('/api/matches', ({ request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to view your matches.' },
        { status: 401 },
      );
    }

    const url = new URL(request.url);
    const reportId = url.searchParams.get('reportId');
    const status = url.searchParams.get('status');
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
    const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') ?? '12')));

    const enriched = demoDb.matches
      .filter((m) => {
        if (reportId && m.lostReportId !== reportId) return false;
        if (status && status !== 'all' && m.status !== status) return false;
        return true;
      })
      .map((m) => {
        const foundItem = demoDb.items.find((i) => i.id === m.foundItemId);
        if (!foundItem) return null;
        return {
          matchId: m.matchId,
          lostReportId: m.lostReportId,
          foundItemId: m.foundItemId,
          foundItem: toPublicItem(foundItem),
          rankingScore: m.rankingScore,
          signals: m.signals,
          status: m.status,
          isDemo: m.isDemo,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const start = (page - 1) * pageSize;
    return HttpResponse.json({
      matches: enriched.slice(start, start + pageSize),
      total: enriched.length,
      page,
      pageSize,
    });
  }),

  http.get('/api/matches/:matchId', ({ params }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to inspect match details.' },
        { status: 401 },
      );
    }

    const match = demoDb.matches.find((m) => m.matchId === params['matchId']);
    if (!match) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: 'Match not found.' }, { status: 404 });
    }

    const lostItem = demoDb.items.find((i) => i.id === match.lostReportId);
    const foundItem = demoDb.items.find((i) => i.id === match.foundItemId);
    if (!lostItem || !foundItem) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Match items missing.' },
        { status: 404 },
      );
    }

    return HttpResponse.json({
      match: {
        matchId: match.matchId,
        rankingScore: match.rankingScore,
        status: match.status,
        distanceMeters: match.distanceMeters,
        lostItem: toPublicItem(lostItem),
        foundItem: toPublicItem(foundItem),
        signals: match.signals,
        signalExplanations: match.signalExplanations,
        ownershipQuestions: [
          {
            id: 'q-distinct-mark',
            prompt:
              'Describe a private mark, accessory, or item inside the case not visible in photos.',
          },
          {
            id: 'q-last-seen',
            prompt: 'Which exact seat, desk, or session were you at when you last had it?',
          },
        ],
        isDemo: match.isDemo,
      },
    });
  }),
];
