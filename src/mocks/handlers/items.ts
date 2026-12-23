import { http, HttpResponse } from 'msw';
import { demoDb, resolveLocationNames, toPublicItem, type DemoItemRecord } from '@/mocks/db';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  ReportFormSchema,
  UpdateReportSchema,
} from '@/features/reporting';

const DEMO_UPLOAD_FALLBACK_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="#171b2d"/><rect x="80" y="60" width="320" height="200" rx="16" fill="#22273e" stroke="#ff488b" stroke-width="2"/><text x="240" y="165" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="14">UPLOADED PHOTO (DEMO)</text></svg>',
  );

export const itemsHandlers = [
  http.get('/api/items', ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const category = url.searchParams.get('category');
    const campusId = url.searchParams.get('campusId');
    const status = url.searchParams.get('status');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
    const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') ?? '12')));

    const filtered = demoDb.items.filter((item) => {
      if (item.status === 'withdrawn') return false;
      if (type && type !== 'all' && item.type !== type) return false;
      if (category && category !== 'all' && item.category !== category) return false;
      if (campusId && campusId !== 'all' && item.campusId !== campusId) return false;
      if (status && status !== 'all' && item.status !== status) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.buildingName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const start = (page - 1) * pageSize;
    const paged = filtered.slice(start, start + pageSize).map(toPublicItem);

    return HttpResponse.json({
      items: paged,
      total: filtered.length,
      page,
      pageSize,
    });
  }),

  http.get('/api/items/:id', ({ params }) => {
    const item = demoDb.items.find((entry) => entry.id === params['id']);
    if (!item) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Item record not found.' },
        { status: 404 },
      );
    }
    return HttpResponse.json({ item: toPublicItem(item) });
  }),

  http.get('/api/reports/mine', () => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to view your reports.' },
        { status: 401 },
      );
    }

    const mine = demoDb.items
      .filter((item) => item.reporterId === demoDb.currentUserId)
      .map(toPublicItem);

    return HttpResponse.json({ items: mine });
  }),

  http.post('/api/uploads', async ({ request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in before uploading photos.' },
        { status: 401 },
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return HttpResponse.json(
        { code: 'INVALID_UPLOAD', message: 'No image file provided.' },
        { status: 400 },
      );
    }

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])
    ) {
      return HttpResponse.json(
        { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Only JPEG, PNG, and WebP images are allowed.' },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return HttpResponse.json(
        { code: 'FILE_TOO_LARGE', message: 'File exceeds the 5 MB size limit.' },
        { status: 400 },
      );
    }

    const assetId = `asset-${String(Date.now())}-${Math.random().toString(36).slice(2, 6)}`;
    const record = {
      assetId,
      url: DEMO_UPLOAD_FALLBACK_URL,
      mimeType: file.type,
      sizeBytes: Math.max(1, file.size),
    };
    demoDb.uploads.set(assetId, record);

    return HttpResponse.json(record, { status: 201 });
  }),

  http.post('/api/reports', async ({ request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to submit a report.' },
        { status: 401 },
      );
    }

    const idempotencyKey = request.headers.get('Idempotency-Key');
    if (idempotencyKey && demoDb.usedIdempotencyKeys.has(idempotencyKey)) {
      return HttpResponse.json(
        { code: 'DUPLICATE_SUBMISSION', message: 'This report was already submitted.' },
        { status: 409 },
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = ReportFormSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Please review the report fields.' },
        { status: 400 },
      );
    }

    const locationNames = resolveLocationNames(parsed.data);
    if (!locationNames) {
      return HttpResponse.json(
        { code: 'INVALID_LOCATION', message: 'Selected campus location does not exist.' },
        { status: 400 },
      );
    }

    if (idempotencyKey) {
      demoDb.usedIdempotencyKeys.add(idempotencyKey);
    }

    const nextNumber = demoDb.items.length + 101;
    const prefix = parsed.data.type === 'lost' ? 'L' : 'F';
    const now = new Date().toISOString();

    const record: DemoItemRecord = {
      id: `item-${parsed.data.type}-${String(nextNumber)}`,
      referenceCode: `FND-${prefix}-${String(nextNumber)}`,
      type: parsed.data.type,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      status: 'open',
      campusId: parsed.data.campusId,
      campusName: locationNames.campusName,
      buildingId: parsed.data.buildingId,
      buildingName: locationNames.buildingName,
      floorId: parsed.data.floorId,
      floorName: locationNames.floorName,
      roomId: parsed.data.roomId,
      roomName: locationNames.roomName,
      observedAt: parsed.data.observedAt,
      createdAt: now,
      updatedAt: now,
      reporterId: demoDb.currentUserId,
      photoUrls:
        parsed.data.photoUrls.length > 0 ? parsed.data.photoUrls : [DEMO_UPLOAD_FALLBACK_URL],
      outdoorPin: parsed.data.outdoorPin,
      locationPhotoUrl: parsed.data.locationPhotoUrl,
      privateDetail: parsed.data.type === 'found' ? parsed.data.privateDetail : undefined,
      isDemo: true,
    };

    demoDb.items.unshift(record);
    return HttpResponse.json({ item: toPublicItem(record) }, { status: 201 });
  }),

  http.patch('/api/reports/:id', async ({ params, request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const item = demoDb.items.find((entry) => entry.id === params['id']);
    if (!item) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Report not found.' },
        { status: 404 },
      );
    }
    if (item.reporterId !== demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'FORBIDDEN', message: 'You can only edit your own reports.' },
        { status: 403 },
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = UpdateReportSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Invalid report update values.' },
        { status: 400 },
      );
    }

    item.title = parsed.data.title;
    item.description = parsed.data.description;
    item.category = parsed.data.category;
    item.updatedAt = new Date().toISOString();

    return HttpResponse.json({ item: toPublicItem(item) });
  }),

  http.post('/api/reports/:id/withdraw', ({ params }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const item = demoDb.items.find((entry) => entry.id === params['id']);
    if (!item) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Report not found.' },
        { status: 404 },
      );
    }
    if (item.reporterId !== demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'FORBIDDEN', message: 'You can only withdraw your own reports.' },
        { status: 403 },
      );
    }

    item.status = 'withdrawn';
    item.updatedAt = new Date().toISOString();
    return HttpResponse.json({ item: toPublicItem(item) });
  }),
];
