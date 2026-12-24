import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { useToast } from '@/app/providers/toast-context';
import { ApiError } from '@/lib/api-client';
import {
  fetchHandover,
  resendHandoverOtp,
  scanHandoverQr,
  verifyHandoverOtp,
} from '../api/handover-api';

const LazyQrCodeDisplay = React.lazy(() =>
  import('./QrCodeDisplay').then((m) => ({ default: m.QrCodeDisplay })),
);
const LazyQrCameraScanner = React.lazy(() =>
  import('./QrCameraScanner').then((m) => ({ default: m.QrCameraScanner })),
);

export function HandoverPage() {
  const { t, i18n } = useTranslation();
  const { handoverId = '' } = useParams();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [manualToken, setManualToken] = React.useState('');
  const [otpInput, setOtpInput] = React.useState('');
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  const handoverQuery = useQuery({
    queryKey: ['handover', handoverId],
    queryFn: ({ signal }) => fetchHandover(handoverId, signal),
    enabled: handoverId.length > 0,
    refetchInterval: (query) => {
      const status = query.state.data?.handover.status;
      if (status === 'completed' || status === 'expired' || status === 'locked') {
        return false;
      }
      return 3000;
    },
  });

  const handover = handoverQuery.data?.handover;

  React.useEffect(() => {
    if (!handover?.resendAvailableAt) {
      return;
    }
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [handover?.resendAvailableAt]);

  const cooldownSeconds = handover?.resendAvailableAt
    ? Math.max(0, Math.ceil((Date.parse(handover.resendAvailableAt) - nowMs) / 1000))
    : 0;

  const scanMutation = useMutation({
    mutationFn: (payload: { qrToken: string; method: 'camera' | 'manual' }) =>
      scanHandoverQr(handoverId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['handover', handoverId], data);
      notify({ title: t('handover.qrVerifiedToast'), variant: 'success' });
    },
  });

  const otpMutation = useMutation({
    mutationFn: (otp: string) => verifyHandoverOtp(handoverId, { otp }),
    onSuccess: async (data) => {
      queryClient.setQueryData(['handover', handoverId], data);
      await queryClient.invalidateQueries({ queryKey: ['claims'] });
      await queryClient.invalidateQueries({ queryKey: ['recovery-history'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      notify({ title: t('handover.completedToast'), variant: 'success' });
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => resendHandoverOtp(handoverId),
    onSuccess: (data) => {
      queryClient.setQueryData(['handover', handoverId], data);
      notify({ title: t('handover.otpResentToast'), variant: 'info' });
    },
  });

  const scanError = scanMutation.error instanceof ApiError ? scanMutation.error.message : null;
  const otpError = otpMutation.error instanceof ApiError ? otpMutation.error.message : null;
  const resendError =
    resendMutation.error instanceof ApiError ? resendMutation.error.message : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/student/claims" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('handover.backToClaims')}
      </Link>

      <DataStateBoundary
        isLoading={handoverQuery.isLoading}
        error={handoverQuery.error}
        isEmpty={!handover}
        onRetry={() => void handoverQuery.refetch()}
      >
        {handover ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary" icon={<QrCode className="h-3 w-3" />}>
                      {t(`handover.status.${handover.status}`)}
                    </Badge>
                    <Badge variant="info">{t(`handover.role.${handover.viewerRole}`)}</Badge>
                    {handover.isDemo ? (
                      <Badge variant="default">{t('common.demoBadge')}</Badge>
                    ) : null}
                  </div>
                  <span className="font-mono text-xs text-text-muted">
                    {handover.handoverId} · {handover.referenceCode}
                  </span>
                </div>
                <CardTitle className="mt-2 text-2xl">{handover.itemTitle}</CardTitle>
                <CardDescription>
                  {handover.campusName} · {handover.buildingName}
                </CardDescription>
              </CardHeader>
            </Card>

            {handover.status === 'completed' ? (
              <Card className="border-success/40 bg-success-surface/35">
                <CardHeader>
                  <div className="flex items-center gap-2 text-success">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <CardTitle>{t('handover.completedHeading')}</CardTitle>
                  </div>
                  <CardDescription>
                    {t('handover.completedBody')}
                    {handover.completedAt
                      ? ` (${new Intl.DateTimeFormat(i18n.language, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(handover.completedAt))})`
                      : ''}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to="/student/recovery-history" className={buttonVariants()}>
                    {t('shell.recoveryHistory')}
                  </Link>
                </CardContent>
              </Card>
            ) : null}

            {handover.status === 'expired' || handover.status === 'locked' ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[14px] border border-danger/40 bg-danger-surface p-4 text-sm text-danger"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {handover.status === 'expired'
                    ? t('handover.expiredNotice')
                    : t('handover.lockedNotice')}
                </span>
              </div>
            ) : null}

            {/* Claimant View: Show QR + Manual Code + Server-Issued OTP */}
            {handover.viewerRole === 'claimant' && handover.status !== 'completed' ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('handover.claimantQrTitle')}</CardTitle>
                    <CardDescription>{t('handover.claimantQrSubtitle')}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center gap-4">
                    {handover.qrToken ? (
                      <>
                        <React.Suspense
                          fallback={<Skeleton className="h-56 w-56 rounded-[14px]" />}
                        >
                          <LazyQrCodeDisplay
                            value={handover.qrToken}
                            alt={`Handover QR ${handover.handoverId}`}
                          />
                        </React.Suspense>
                        <div className="w-full rounded-[10px] border border-border bg-surface-muted p-3 text-center">
                          <p className="font-label-mono text-[10px] text-text-muted">
                            {t('handover.manualCodeLabel')}
                          </p>
                          <p className="mt-1 select-all font-mono text-sm font-semibold text-text-primary">
                            {handover.qrToken}
                          </p>
                        </div>
                      </>
                    ) : null}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
                      <CardTitle>{t('handover.claimantOtpTitle')}</CardTitle>
                    </div>
                    <CardDescription>{t('handover.claimantOtpSubtitle')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {handover.otpCodeForClaimant ? (
                      <>
                        <div className="rounded-[12px] border border-primary/40 bg-primary/10 p-4 text-center">
                          <p className="font-mono text-3xl font-bold tracking-[0.25em] text-text-primary">
                            {handover.otpCodeForClaimant}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={cooldownSeconds > 0}
                          loading={resendMutation.isPending}
                          onClick={() => {
                            void resendMutation.mutateAsync();
                          }}
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          {cooldownSeconds > 0
                            ? t('handover.resendCooldown', { seconds: cooldownSeconds })
                            : t('handover.resendOtp')}
                        </Button>
                        {resendError ? (
                          <p role="alert" className="text-xs font-medium text-danger">
                            {resendError}
                          </p>
                        ) : null}
                      </>
                    ) : (
                      <div className="rounded-[12px] border border-border bg-surface-muted/70 p-4 text-xs text-text-secondary">
                        {t('handover.waitingForHolderScan')}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : null}

            {/* Holder / Admin View: Scan QR (or manual fallback) -> Enter Claimant OTP */}
            {(handover.viewerRole === 'holder' || handover.viewerRole === 'admin') &&
            handover.status !== 'completed' ? (
              <div className="space-y-6">
                {handover.status === 'awaiting_qr_scan' ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('handover.holderScanTitle')}</CardTitle>
                      <CardDescription>{t('handover.holderScanSubtitle')}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <React.Suspense
                        fallback={<Skeleton className="h-44 w-full rounded-[12px]" />}
                      >
                        <LazyQrCameraScanner
                          disabled={scanMutation.isPending}
                          onScan={(decodedText) => {
                            if (!scanMutation.isPending) {
                              scanMutation.mutate({ qrToken: decodedText, method: 'camera' });
                            }
                          }}
                        />
                      </React.Suspense>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!scanMutation.isPending && manualToken.trim().length > 0) {
                            scanMutation.mutate({
                              qrToken: manualToken.trim(),
                              method: 'manual',
                            });
                          }
                        }}
                        className="space-y-3 border-t border-border pt-4"
                      >
                        <Input
                          label={t('handover.manualFallbackLabel')}
                          placeholder="FND-QR-501-SIG9A2"
                          value={manualToken}
                          onChange={(e) => {
                            setManualToken(e.target.value);
                          }}
                        />
                        {scanError ? (
                          <p role="alert" className="text-xs font-medium text-danger">
                            {scanError}
                          </p>
                        ) : null}
                        <Button
                          type="submit"
                          loading={scanMutation.isPending}
                          disabled={manualToken.trim().length < 6}
                        >
                          {t('handover.verifyQrButton')}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                ) : null}

                {handover.status === 'awaiting_otp' ? (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle>{t('handover.holderOtpTitle')}</CardTitle>
                        <Badge variant="warning">
                          {t('handover.attemptsRemaining', {
                            count: handover.attemptsRemaining,
                            max: handover.maxAttempts,
                          })}
                        </Badge>
                      </div>
                      <CardDescription>{t('handover.holderOtpSubtitle')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!otpMutation.isPending) {
                            otpMutation.mutate(otpInput.trim());
                          }
                        }}
                        className="space-y-4"
                      >
                        <Input
                          label={t('handover.enterOtpLabel')}
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="000000"
                          value={otpInput}
                          onChange={(e) => {
                            setOtpInput(e.target.value);
                          }}
                          required
                        />
                        {otpError ? (
                          <p role="alert" className="text-xs font-medium text-danger">
                            {otpError}
                          </p>
                        ) : null}
                        <Button
                          type="submit"
                          loading={otpMutation.isPending}
                          disabled={otpInput.trim().length !== 6}
                        >
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          {t('handover.confirmHandoverButton')}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </DataStateBoundary>
    </div>
  );
}
