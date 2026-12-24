import { describe, expect, it } from 'vitest';
import { demoDb } from '@/mocks/db';
import { fetchRecoveryHistory, submitClaim } from '../api/claims-api';
import {
  CLAIM_STATE_MACHINE,
  canClaimBeCancelled,
  isValidServerTransition,
} from '../lib/claim-state-machine';
import { CLAIM_STATES } from '../schemas/claims';

describe('Claim state machine', () => {
  it('defines metadata for every explicit claim state', () => {
    expect(Object.keys(CLAIM_STATE_MACHINE)).toEqual([...CLAIM_STATES]);
    expect(CLAIM_STATE_MACHINE.completed.isTerminal).toBe(true);
    expect(CLAIM_STATE_MACHINE.disputed.isTerminal).toBe(false);
  });

  it('validates allowed vs disallowed transitions', () => {
    expect(isValidServerTransition('submitted', 'checking')).toBe(true);
    expect(isValidServerTransition('submitted', 'completed')).toBe(false);
    expect(isValidServerTransition('handover_scheduled', 'verifying')).toBe(true);
    expect(isValidServerTransition('verifying', 'completed')).toBe(true);
    expect(isValidServerTransition('completed', 'cancelled')).toBe(false);
  });

  it('enforces cancellation rules per state', () => {
    expect(canClaimBeCancelled('submitted')).toBe(true);
    expect(canClaimBeCancelled('handover_scheduled')).toBe(true);
    expect(canClaimBeCancelled('verifying')).toBe(false);
    expect(canClaimBeCancelled('completed')).toBe(false);
    expect(canClaimBeCancelled('rejected')).toBe(false);
  });

  it('handles rejected claim without adding to recovery history', async () => {
    demoDb.currentUserId = 'usr-student-1';

    const res = await submitClaim(
      {
        matchId: 'match-302',
        answers: [{ questionId: 'q-1', answer: 'unknown guess' }],
        evidenceUrls: [],
      },
      'claim-test-reject-1',
    );

    expect(res.claim.status).toBe('rejected');
    expect(res.claim.handoverId).toBeUndefined();

    const history = await fetchRecoveryHistory();
    expect(history.recoveries).toHaveLength(0);
  });
});
