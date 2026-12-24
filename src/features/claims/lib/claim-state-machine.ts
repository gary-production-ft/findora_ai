import type { ClaimStatus } from '../schemas/claims';

export interface ClaimStateMetadata {
  status: ClaimStatus;
  labelKey: string;
  badgeVariant: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
  isTerminal: boolean;
  canCancel: boolean;
  allowedNextStates: readonly ClaimStatus[];
  progressStep: number;
}

/**
 * Explicit claim state machine definition.
 * The server owns and enforces all actual state transitions; the frontend uses this
 * table strictly for accurate progress visualization, status labels, and UI affordances.
 */
export const CLAIM_STATE_MACHINE: Record<ClaimStatus, ClaimStateMetadata> = {
  submitted: {
    status: 'submitted',
    labelKey: 'claims.states.submitted',
    badgeVariant: 'info',
    isTerminal: false,
    canCancel: true,
    allowedNextStates: ['checking', 'cancelled'],
    progressStep: 1,
  },
  checking: {
    status: 'checking',
    labelKey: 'claims.states.checking',
    badgeVariant: 'info',
    isTerminal: false,
    canCancel: true,
    allowedNextStates: ['under_review', 'rejected', 'cancelled'],
    progressStep: 2,
  },
  under_review: {
    status: 'under_review',
    labelKey: 'claims.states.under_review',
    badgeVariant: 'warning',
    isTerminal: false,
    canCancel: true,
    allowedNextStates: ['approved', 'rejected', 'disputed', 'cancelled'],
    progressStep: 3,
  },
  approved: {
    status: 'approved',
    labelKey: 'claims.states.approved',
    badgeVariant: 'success',
    isTerminal: false,
    canCancel: true,
    allowedNextStates: ['handover_scheduled', 'expired', 'cancelled'],
    progressStep: 4,
  },
  rejected: {
    status: 'rejected',
    labelKey: 'claims.states.rejected',
    badgeVariant: 'danger',
    isTerminal: true,
    canCancel: false,
    allowedNextStates: ['disputed'],
    progressStep: 3,
  },
  handover_scheduled: {
    status: 'handover_scheduled',
    labelKey: 'claims.states.handover_scheduled',
    badgeVariant: 'primary',
    isTerminal: false,
    canCancel: true,
    allowedNextStates: ['verifying', 'expired', 'cancelled'],
    progressStep: 5,
  },
  verifying: {
    status: 'verifying',
    labelKey: 'claims.states.verifying',
    badgeVariant: 'primary',
    isTerminal: false,
    canCancel: false,
    allowedNextStates: ['completed', 'disputed', 'expired'],
    progressStep: 6,
  },
  completed: {
    status: 'completed',
    labelKey: 'claims.states.completed',
    badgeVariant: 'success',
    isTerminal: true,
    canCancel: false,
    allowedNextStates: [],
    progressStep: 7,
  },
  cancelled: {
    status: 'cancelled',
    labelKey: 'claims.states.cancelled',
    badgeVariant: 'default',
    isTerminal: true,
    canCancel: false,
    allowedNextStates: [],
    progressStep: 0,
  },
  expired: {
    status: 'expired',
    labelKey: 'claims.states.expired',
    badgeVariant: 'warning',
    isTerminal: true,
    canCancel: false,
    allowedNextStates: [],
    progressStep: 0,
  },
  disputed: {
    status: 'disputed',
    labelKey: 'claims.states.disputed',
    badgeVariant: 'danger',
    isTerminal: false,
    canCancel: false,
    allowedNextStates: ['under_review', 'approved', 'rejected'],
    progressStep: 3,
  },
};

export function isValidServerTransition(from: ClaimStatus, to: ClaimStatus): boolean {
  return CLAIM_STATE_MACHINE[from].allowedNextStates.includes(to);
}

export function canClaimBeCancelled(status: ClaimStatus): boolean {
  return CLAIM_STATE_MACHINE[status].canCancel;
}
