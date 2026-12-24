import { http, HttpResponse } from 'msw';
import { demoDb, type DemoHandoverRecord } from '@/mocks/db';
import { ScanQrInputSchema, VerifyOtpInputSchema } from '@/features/handover';

function resolveViewerRole(handover: DemoHandoverRecord, userId: string) {
  const user = demoDb.users.find((u) => u.id === userId);
  if (user?.role === 'admin' || user?.role === 'moderator') {
    return 'admin' as const;
  }
  if (handover.holderId === userId) {
    return 'holder' as const;
  }
  return 'claimant' as const;
}

function toHandoverDto(handover: DemoHandoverRecord, userId: string) {
  const viewerRole = resolveViewerRole(handover, userId);
  return {
    handoverId: handover.handoverId,
    claimId: handover.claimId,
    itemTitle: handover.itemTitle,
    referenceCode: handover.referenceCode,
    campusName: handover.campusName,
    buildingName: handover.buildingName,
    viewerRole,
    status: handover.status,
    ...(viewerRole === 'claimant'
      ? { qrToken: handover.qrToken, qrExpiresAt: handover.qrExpiresAt }
      : {}),
    ...(viewerRole === 'claimant' && handover.otpIssued
      ? {
          otpCodeForClaimant: handover.otpCode,
          otpExpiresAt: handover.otpExpiresAt,
          resendAvailableAt: handover.resendAvailableAt,
        }
      : {}),
    attemptsRemaining: handover.attemptsRemaining,
    maxAttempts: handover.maxAttempts,
    ...(handover.completedAt ? { completedAt: handover.completedAt } : {}),
    isDemo: handover.isDemo,
  };
}

export const handoverHandlers = [
  http.get('/api/handovers/:handoverId', ({ params }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to access handover.' },
        { status: 401 },
      );
    }

    const handover = demoDb.handovers.get(String(params['handoverId'] ?? ''));
    if (!handover) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Handover session not found.' },
        { status: 404 },
      );
    }

    return HttpResponse.json({
      handover: toHandoverDto(handover, demoDb.currentUserId),
    });
  }),

  http.post('/api/handovers/:handoverId/scan-qr', async ({ params, request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const handover = demoDb.handovers.get(String(params['handoverId'] ?? ''));
    if (!handover) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Handover session not found.' },
        { status: 404 },
      );
    }

    const viewerRole = resolveViewerRole(handover, demoDb.currentUserId);
    if (viewerRole !== 'holder' && viewerRole !== 'admin') {
      return HttpResponse.json(
        {
          code: 'FORBIDDEN',
          message: 'Only an authorized finder or campus moderator can verify the QR.',
        },
        { status: 403 },
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = ScanQrInputSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Invalid QR token format.' },
        { status: 400 },
      );
    }

    if (handover.qrUsed) {
      return HttpResponse.json(
        { code: 'QR_ALREADY_USED', message: 'This QR token has already been redeemed.' },
        { status: 409 },
      );
    }

    if (Date.now() > Date.parse(handover.qrExpiresAt) || handover.status === 'expired') {
      handover.status = 'expired';
      return HttpResponse.json(
        { code: 'QR_EXPIRED', message: 'This QR token has expired. Ask the claimant to refresh.' },
        { status: 410 },
      );
    }

    if (parsed.data.qrToken !== handover.qrToken) {
      return HttpResponse.json(
        { code: 'INVALID_QR_TOKEN', message: 'QR signature verification failed.' },
        { status: 400 },
      );
    }

    const now = Date.now();
    handover.qrUsed = true;
    handover.status = 'awaiting_otp';
    handover.otpIssued = true;
    handover.otpExpiresAt = new Date(now + 10 * 60_000).toISOString();
    handover.resendAvailableAt = new Date(now + 30_000).toISOString();
    handover.verificationMethod =
      parsed.data.method === 'manual' ? 'manual_token_and_otp' : 'qr_and_otp';

    const claim = demoDb.claims.find((c) => c.claimId === handover.claimId);
    if (claim) {
      claim.status = 'verifying';
      claim.updatedAt = new Date(now).toISOString();
      claim.timeline.push({
        id: `${claim.claimId}-qr-${String(claim.timeline.length + 1)}`,
        status: 'verifying',
        note: 'QR token verified by holder; OTP issued to claimant.',
        actorRole: 'moderator',
        timestamp: new Date(now).toISOString(),
      });
    }

    return HttpResponse.json({
      handover: toHandoverDto(handover, demoDb.currentUserId),
    });
  }),

  http.post('/api/handovers/:handoverId/verify-otp', async ({ params, request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const handover = demoDb.handovers.get(String(params['handoverId'] ?? ''));
    if (!handover) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Handover session not found.' },
        { status: 404 },
      );
    }

    const viewerRole = resolveViewerRole(handover, demoDb.currentUserId);
    if (viewerRole !== 'holder' && viewerRole !== 'admin') {
      return HttpResponse.json(
        { code: 'FORBIDDEN', message: 'Only the holder or moderator can enter the handover OTP.' },
        { status: 403 },
      );
    }

    if (handover.status === 'locked' || handover.attemptsRemaining <= 0) {
      return HttpResponse.json(
        { code: 'ATTEMPTS_EXCEEDED', message: 'Maximum OTP attempts reached. Handover locked.' },
        { status: 429 },
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = VerifyOtpInputSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Enter a valid 6-digit OTP.' },
        { status: 400 },
      );
    }

    if (parsed.data.otp !== handover.otpCode) {
      handover.attemptsRemaining = Math.max(0, handover.attemptsRemaining - 1);
      if (handover.attemptsRemaining === 0) {
        handover.status = 'locked';
      }
      return HttpResponse.json(
        {
          code: 'WRONG_OTP',
          message:
            handover.attemptsRemaining > 0
              ? `Incorrect OTP. ${String(handover.attemptsRemaining)} attempt(s) remaining.`
              : 'Incorrect OTP. Handover locked due to attempt limit.',
        },
        { status: 400 },
      );
    }

    const nowIso = new Date().toISOString();
    handover.status = 'completed';
    handover.completedAt = nowIso;

    const claim = demoDb.claims.find((c) => c.claimId === handover.claimId);
    if (claim) {
      claim.status = 'completed';
      claim.updatedAt = nowIso;
      claim.timeline.push({
        id: `${claim.claimId}-done-${String(claim.timeline.length + 1)}`,
        status: 'completed',
        note: 'Dual QR + OTP verification confirmed by server. Recovery completed.',
        actorRole: 'system',
        timestamp: nowIso,
      });

      demoDb.recoveries.unshift({
        recoveryId: `rec-${String(demoDb.recoveries.length + 1)}`,
        claimId: claim.claimId,
        handoverId: handover.handoverId,
        userId: claim.claimantId,
        itemTitle: handover.itemTitle,
        referenceCode: handover.referenceCode,
        campusName: handover.campusName,
        buildingName: handover.buildingName,
        completedAt: nowIso,
        verificationMethod: handover.verificationMethod ?? 'qr_and_otp',
        isDemo: true,
      });
    }

    return HttpResponse.json({
      handover: toHandoverDto(handover, demoDb.currentUserId),
    });
  }),

  http.post('/api/handovers/:handoverId/resend-otp', ({ params }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const handover = demoDb.handovers.get(String(params['handoverId'] ?? ''));
    if (!handover) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Handover session not found.' },
        { status: 404 },
      );
    }

    if (handover.resendAvailableAt && Date.now() < Date.parse(handover.resendAvailableAt)) {
      return HttpResponse.json(
        { code: 'RESEND_COOLDOWN', message: 'Please wait before requesting a new OTP.' },
        { status: 429 },
      );
    }

    const now = Date.now();
    handover.otpCode = '615284';
    handover.otpIssued = true;
    handover.otpExpiresAt = new Date(now + 10 * 60_000).toISOString();
    handover.resendAvailableAt = new Date(now + 30_000).toISOString();

    return HttpResponse.json({
      handover: toHandoverDto(handover, demoDb.currentUserId),
    });
  }),
];
