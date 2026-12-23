import { http, HttpResponse } from 'msw';
import { canCurrentUserViewPreciseLocation, demoDb, toPublicItem } from '@/mocks/db';

const SUGGESTION_SEEDS = [
  'wireless headphones library',
  'graphing calculator systems lab',
  'brass keyring student commons',
  'electronics central library',
  'black case periodicals wing',
];

export const searchHandlers = [
  http.get('/api/search', ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const type = url.searchParams.get('type');
    const category = url.searchParams.get('category');
    const campusId = url.searchParams.get('campusId');
    const buildingId = url.searchParams.get('buildingId');
    const dateFrom = url.searchParams.get('dateFrom');
    const dateTo = url.searchParams.get('dateTo');
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
    const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') ?? '12')));

    const tokens = q.split(/\s+/).filter((token) => token.length > 1);

    const matched = demoDb.items.filter((item) => {
      if (item.status === 'withdrawn') return false;
      if (type && type !== 'all' && item.type !== type) return false;
      if (category && category !== 'all' && item.category !== category) return false;
      if (campusId && campusId !== 'all' && item.campusId !== campusId) return false;
      if (buildingId && buildingId !== 'all' && item.buildingId !== buildingId) return false;

      const observedMs = Date.parse(item.observedAt);
      if (dateFrom) {
        const fromMs = Date.parse(dateFrom);
        if (!Number.isNaN(fromMs) && observedMs < fromMs) return false;
      }
      if (dateTo) {
        const toMs = Date.parse(`${dateTo}T23:59:59.999Z`);
        if (!Number.isNaN(toMs) && observedMs > toMs) return false;
      }

      if (tokens.length > 0) {
        const haystack = [
          item.title,
          item.description,
          item.category,
          item.campusName,
          item.buildingName,
          ...(canCurrentUserViewPreciseLocation(item) ? [item.roomName] : []),
        ]
          .join(' ')
          .toLowerCase();
        return tokens.some((token) => haystack.includes(token));
      }
      return true;
    });

    const start = (page - 1) * pageSize;
    return HttpResponse.json({
      items: matched.slice(start, start + pageSize).map(toPublicItem),
      total: matched.length,
      page,
      pageSize,
      appliedInterpretation:
        tokens.length > 0 ? `Matched keywords: ${tokens.join(', ')}` : undefined,
    });
  }),

  http.get('/api/search/suggestions', ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    if (!q) {
      return HttpResponse.json({ suggestions: SUGGESTION_SEEDS.slice(0, 4) });
    }

    const fromItems = demoDb.items
      .filter((item) => item.status !== 'withdrawn' && item.title.toLowerCase().includes(q))
      .map((item) => item.title);

    const combined = Array.from(
      new Set([...fromItems, ...SUGGESTION_SEEDS.filter((seed) => seed.toLowerCase().includes(q))]),
    ).slice(0, 5);

    return HttpResponse.json({ suggestions: combined });
  }),
];
