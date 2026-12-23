import * as React from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, buttonVariants } from '@/components/ui';
import { ApiError } from '@/lib/api-client';
import { enqueueAiJob, fetchAiJobStatus } from '../api/matches-api';
import type { AiJobStatus } from '../schemas/matches';

export interface AiProcessingStepProps {
  reportId: string;
  referenceCode: string;
}

export function AiProcessingStep({ reportId, referenceCode }: AiProcessingStepProps) {
  const { t } = useTranslation();
  const [jobId, setJobId] = React.useState<string | null>(null);
  const startedForReportRef = React.useRef<string | null>(null);

  const enqueueMutation = useMutation({
    mutationFn: () => enqueueAiJob(reportId),
    onSuccess: (data) => {
      setJobId(data.jobId);
    },
  });

  React.useEffect(() => {
    if (startedForReportRef.current === reportId) {
      return;
    }
    startedForReportRef.current = reportId;
    enqueueMutation.mutate();
  }, [enqueueMutation, reportId]);

  const pollQuery = useQuery({
    queryKey: ['ai-jobs', jobId],
    queryFn: ({ signal }) => fetchAiJobStatus(jobId ?? '', signal),
    enabled: Boolean(jobId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'done' || status === 'failed') {
        return false;
      }
      return 600;
    },
  });

  const effectiveStatus: AiJobStatus =
    enqueueMutation.isError || pollQuery.isError
      ? 'failed'
      : (pollQuery.data?.status ?? enqueueMutation.data?.status ?? 'queued');

  const statusBadge = (() => {
    switch (effectiveStatus) {
      case 'done':
        return (
          <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
            {t('matches.jobStatus.done')}
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="danger" icon={<AlertTriangle className="h-3.5 w-3.5" />}>
            {t('matches.jobStatus.failed')}
          </Badge>
        );
      case 'processing':
        return (
          <Badge
            variant="primary"
            icon={<Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />}
          >
            {t('matches.jobStatus.processing')}
          </Badge>
        );
      default:
        return (
          <Badge variant="info" icon={<Clock className="h-3.5 w-3.5" />}>
            {t('matches.jobStatus.queued')}
          </Badge>
        );
    }
  })();

  const errorText =
    pollQuery.data?.errorMessage ??
    (enqueueMutation.error instanceof ApiError
      ? enqueueMutation.error.message
      : pollQuery.error instanceof ApiError
        ? pollQuery.error.message
        : null);

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-[12px] border border-success/40 bg-success-surface/50 p-4 text-xs text-text-secondary">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
        <div>
          <p className="font-semibold text-text-primary">
            {t('matches.reportSavedGuarantee', { referenceCode })}
          </p>
          <p className="mt-1">{t('matches.reportSavedSubtext')}</p>
        </div>
      </div>

      <div className="rounded-[14px] border border-border-strong bg-surface-muted/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 className="text-base font-semibold text-text-primary">
              {t('matches.aiStepHeading')}
            </h3>
          </div>
          {statusBadge}
        </div>

        <p className="mt-2 text-sm text-text-secondary">
          {effectiveStatus === 'done'
            ? t('matches.aiDoneSummary', { count: pollQuery.data?.matchCount ?? 0 })
            : effectiveStatus === 'failed'
              ? (errorText ?? t('matches.aiFailedSummary'))
              : t('matches.aiWorkingSummary')}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          {effectiveStatus === 'done' ? (
            <Link to="/student/matches" className={buttonVariants()}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {t('matches.viewMatchesCta')}
            </Link>
          ) : null}

          {effectiveStatus === 'failed' ? (
            <Button
              type="button"
              variant="secondary"
              loading={enqueueMutation.isPending}
              onClick={() => {
                setJobId(null);
                enqueueMutation.mutate();
              }}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('matches.retryAi')}
            </Button>
          ) : null}

          <Link to="/student/reports" className={buttonVariants({ variant: 'outline' })}>
            {t('matches.goToMyReports')}
          </Link>
        </div>
      </div>
    </div>
  );
}
