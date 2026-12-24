import { http, HttpResponse } from 'msw';
import { demoDb, type DemoClaimRecord, type DemoHandoverRecord } from '@/mocks/db';
import { CreateClaimInputSchema, canClaimBeCancelled } from '@/features/claims';

function toClaimDto(claim: DemoClaimRecord) {
  return {
    claimId: claim.claimId,
    matchId: claim.matchId,
    itemTitle: claim.itemTitle,
    itemReferenceCode: claim.itemReferenceCode,
    campusName: claim.campusName,
    buildingName: claim.buildingName,
    status: claim.status,
    ...(claim.handoverId ? { handoverId: claim.handoverId } : {}),
    ...(claim.decisionReason ? { decisionReason: claim.decisionReason } : {}),
    evidenceUrls: claim.evidenceUrls,
    timeline: claim.timeline,
    createdAt: claim.createdAt,
    updatedAt: claim.updatedAt,
    isDemo: claim.isDemo,
  };
}

export const claimsHandlers = [
  http.get('/api/claims', () => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to view your claims.' },
        { status: 401 },
      );
    }

    const user = demoDb.users.find((u) => u.id === demoDb.currentUserId);
    const isStaff = user?.role === 'moderator' || user?.role === 'admin';
    const visible = demoDb.claims
      .filter(
        (c) =>
          isStaff || c.claimantId === demoDb.currentUserId || c.holderId === demoDb.currentUserId,
      )
      .map(toClaimDto);

    return HttpResponse.json({ claims: visible });
  }),

  http.post('/api/claims', async ({ request }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to submit a claim.' },
        { status: 401 },
      );
    }

    const idempotencyKey = request.headers.get('Idempotency-Key');
    if (idempotencyKey && demoDb.usedIdempotencyKeys.has(idempotencyKey)) {
      return HttpResponse.json(
        { code: 'DUPLICATE_SUBMISSION', message: 'This claim was already submitted.' },
        { status: 409 },
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = CreateClaimInputSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Please answer all ownership-proof questions.' },
        { status: 400 },
      );
    }

    const match = demoDb.matches.find((m) => m.matchId === parsed.data.matchId);
    if (!match) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: 'Match not found.' }, { status: 404 });
    }
    const foundItem = demoDb.items.find((i) => i.id === match.foundItemId);
    if (!foundItem) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Found item not found.' },
        { status: 404 },
      );
    }

    if (idempotencyKey) {
      demoDb.usedIdempotencyKeys.add(idempotencyKey);
    }

    const now = new Date().toISOString();
    const claimId = `claim-${String(demoDb.claims.length + 401)}`;
    const combinedAnswers = parsed.data.answers.map((a) => a.answer.toLowerCase()).join(' ');

    // Server-side fake/mismatch claim detection demo rule
    const isRejected =
      match.matchId === 'match-302' ||
      combinedAnswers.includes('unknown') ||
      combinedAnswers.includes('guess');

    if (isRejected) {
      const rejectedClaim: DemoClaimRecord = {
        claimId,
        matchId: match.matchId,
        claimantId: demoDb.currentUserId,
        holderId: foundItem.reporterId,
        itemTitle: foundItem.title,
        itemReferenceCode: foundItem.referenceCode,
        campusName: foundItem.campusName,
        buildingName: foundItem.buildingName,
        status: 'rejected',
        decisionReason:
          'Server verification could not confirm ownership from the provided details.',
        evidenceUrls: parsed.data.evidenceUrls,
        timeline: [
          {
            id: `${claimId}-1`,
            status: 'submitted',
            note: 'Claim submitted for verification.',
            actorRole: 'student',
            timestamp: now,
          },
          {
            id: `${claimId}-2`,
            status: 'checking',
            note: 'Automated consistency check flagged mismatch.',
            actorRole: 'system',
            timestamp: now,
          },
          {
            id: `${claimId}-3`,
            status: 'rejected',
            note: 'Claim rejected because answers did not match private verification records.',
            actorRole: 'moderator',
            timestamp: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
        isDemo: true,
      };
      demoDb.claims.unshift(rejectedClaim);
      return HttpResponse.json({ claim: toClaimDto(rejectedClaim) }, { status: 201 });
    }

    const handoverId = `hnd-${String(demoDb.handovers.size + 501)}`;
    const newHandover: DemoHandoverRecord = {
      handoverId,
      claimId,
      claimantId: demoDb.currentUserId,
      holderId: foundItem.reporterId,
      itemTitle: foundItem.title,
      referenceCode: foundItem.referenceCode,
      campusName: foundItem.campusName,
      buildingName: foundItem.buildingName,
      status: 'awaiting_qr_scan',
      qrToken: `FND-QR-${String(demoDb.handovers.size + 501)}-SIG`,
      qrExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
      qrUsed: false,
      otpCode: '739104',
      otpIssued: false,
      attemptsRemaining: 3,
      maxAttempts: 3,
      isDemo: true,
    };
    demoDb.handovers.set(handoverId, newHandover);

    const approvedClaim: DemoClaimRecord = {
      claimId,
      matchId: match.matchId,
      claimantId: demoDb.currentUserId,
      holderId: foundItem.reporterId,
      itemTitle: foundItem.title,
      itemReferenceCode: foundItem.referenceCode,
      campusName: foundItem.campusName,
      buildingName: foundItem.buildingName,
      status: 'handover_scheduled',
      handoverId,
      evidenceUrls: parsed.data.evidenceUrls,
      timeline: [
        {
          id: `${claimId}-1`,
          status: 'submitted',
          note: 'Claim submitted with ownership proof answers.',
          actorRole: 'student',
          timestamp: now,
        },
        {
          id: `${claimId}-2`,
          status: 'checking',
          note: 'Automated verification check completed.',
          actorRole: 'system',
          timestamp: now,
        },
        {
          id: `${claimId}-3`,
          status: 'approved',
          note: 'Ownership proof approved.',
          actorRole: 'moderator',
          timestamp: now,
        },
        {
          id: `${claimId}-4`,
          status: 'handover_scheduled',
          note: `Handover session ${handoverId} scheduled.`,
          actorRole: 'system',
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
      isDemo: true,
    };
    demoDb.claims.unshift(approvedClaim);
    match.status = 'claimed';

    return HttpResponse.json({ claim: toClaimDto(approvedClaim) }, { status: 201 });
  }),

  http.post('/api/claims/:claimId/cancel', ({ params }) => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in required.' },
        { status: 401 },
      );
    }

    const claim = demoDb.claims.find((c) => c.claimId === params['claimId']);
    if (!claim) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: 'Claim not found.' }, { status: 404 });
    }
    if (claim.claimantId !== demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'FORBIDDEN', message: 'Only the claimant can cancel this claim.' },
        { status: 403 },
      );
    }
    if (!canClaimBeCancelled(claim.status)) {
      return HttpResponse.json(
        { code: 'INVALID_STATE_TRANSITION', message: 'Claim can no longer be cancelled.' },
        { status: 409 },
      );
    }

    const now = new Date().toISOString();
    claim.status = 'cancelled';
    claim.updatedAt = now;
    claim.timeline.push({
      id: `${claim.claimId}-cancel-${String(claim.timeline.length + 1)}`,
      status: 'cancelled',
      note: 'Claim cancelled by student.',
      actorRole: 'student',
      timestamp: now,
    });

    return HttpResponse.json({ claim: toClaimDto(claim) });
  }),

  http.get('/api/recovery-history', () => {
    if (!demoDb.currentUserId) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Sign in to view recovery history.' },
        { status: 401 },
      );
    }

    const recoveries = demoDb.recoveries.filter(
      (r) => r.userId === demoDb.currentUserId || demoDb.currentUserId === 'usr-mod-1',
    );
    return HttpResponse.json({ recoveries });
  }),
];
