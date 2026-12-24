import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, QrCode, ShieldAlert, XCircle } from 'lucide-react';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { useToast } from '@/app/providers/toast-context';
import { cancelClaim, fetchClaims } from '../api/claims-api';
import { CLAIM_STATE_MACHINE, canClaimBeCancelled } from '../lib/claim-state-machine';

export function ClaimsListPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const claimsQuery = useQuery({
    queryKey: ['claims', 'list'],
    queryFn: ({ signal }) => fetchClaims(signal),
  });

  const cancelMutation = useMutation({
    mutationFn: (claimId: string) => cancelClaim(claimId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['claims'] });
      notify({ title: t('claims.cancelledToast'), variant: 'info' });
    },
  });

  const claims = claimsQuery.data?.claims ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {t('claims.listTitle')}
          </h1>
          <Badge variant="default">{t('common.demoBadge')}</Badge>
        </div>
        <p className="text-sm text-text-secondary">{t('claims.listSubtitle')}</p>
      </div>

      <DataStateBoundary
        isLoading={claimsQuery.isLoading}
        error={claimsQuery.error}
        isEmpty={claims.length === 0}
        onRetry={() => void claimsQuery.refetch()}
        emptyProps={{
          action: (
            <Link to="/student/matches" className={buttonVariants({ variant: 'secondary' })}>
              {t('shell.myMatches')}
            </Link>
          ),
        }}
      >
        <div className="space-y-5">
          {claims.map((claim) => {
            const meta = CLAIM_STATE_MACHINE[claim.status];
            const showHandoverLink =
              Boolean(claim.handoverId) &&
              (claim.status === 'handover_scheduled' ||
                claim.status === 'verifying' ||
                claim.status === 'completed');

            return (
              <Card key={claim.claimId}>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={meta.badgeVariant}>{t(meta.labelKey)}</Badge>
                      <span className="font-mono text-xs text-text-muted">
                        {claim.claimId} · {claim.itemReferenceCode}
                      </span>
                    </div>
                    <CardTitle>{claim.itemTitle}</CardTitle>
                    <CardDescription>
                      {claim.campusName} · {claim.buildingName}
                    </CardDescription>
                  </div>
                  <span className="font-mono text-xs text-text-muted">
                    {new Intl.DateTimeFormat(i18n.language, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(claim.updatedAt))}
                  </span>
                </CardHeader>

                <CardContent className="space-y-4">
                  {claim.decisionReason ? (
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-[10px] border border-danger/35 bg-danger-surface/60 px-3.5 py-2.5 text-xs text-danger"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{claim.decisionReason}</span>
                    </div>
                  ) : null}

                  <ol className="space-y-2 border-l border-border-strong pl-4">
                    {claim.timeline.map((evt) => {
                      const evtMeta = CLAIM_STATE_MACHINE[evt.status];
                      return (
                        <li key={evt.id} className="space-y-0.5 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-text-primary">
                              {t(evtMeta.labelKey)}
                            </span>
                            <span className="font-mono text-[11px] text-text-muted">
                              {new Intl.DateTimeFormat(i18n.language, {
                                dateStyle: 'short',
                                timeStyle: 'short',
                              }).format(new Date(evt.timestamp))}
                            </span>
                          </div>
                          <p className="text-text-secondary">{evt.note}</p>
                        </li>
                      );
                    })}
                  </ol>
                </CardContent>

                <CardFooter className="justify-between">
                  <div>
                    {claim.status === 'completed' ? (
                      <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                        {t('claims.verifiedCompleted')}
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {canClaimBeCancelled(claim.status) ? (
                      <Button
                        variant="outline"
                        size="sm"
                        loading={cancelMutation.isPending}
                        onClick={() => {
                          void cancelMutation.mutateAsync(claim.claimId);
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('claims.cancelClaim')}
                      </Button>
                    ) : null}

                    {showHandoverLink && claim.handoverId ? (
                      <Link
                        to={`/student/handover/${claim.handoverId}`}
                        className={buttonVariants({ size: 'sm' })}
                      >
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('claims.openHandover')}
                      </Link>
                    ) : null}
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DataStateBoundary>
    </div>
  );
}
