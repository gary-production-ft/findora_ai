import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ShieldCheck, UploadCloud } from 'lucide-react';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from '@/components/ui';
import { useToast } from '@/app/providers/toast-context';
import { ApiError } from '@/lib/api-client';
import { submitClaim, uploadClaimEvidence } from '../api/claims-api';

export interface OwnershipQuestion {
  id: string;
  prompt: string;
}

export interface ClaimSubmissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matchId: string;
  itemTitle: string;
  questions: readonly OwnershipQuestion[];
}

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_BYTES = 5 * 1024 * 1024;

export function ClaimSubmissionDialog({
  open,
  onOpenChange,
  matchId,
  itemTitle,
  questions,
}: ClaimSubmissionDialogProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [evidenceUrls, setEvidenceUrls] = React.useState<string[]>([]);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const [idempotencyKey] = React.useState(() => `claim-${matchId}-${crypto.randomUUID()}`);

  const activeQuestions =
    questions.length > 0
      ? questions
      : [
          {
            id: 'q-proof',
            prompt: t('claims.defaultProofQuestion'),
          },
        ];

  const submitMutation = useMutation({
    mutationFn: () =>
      submitClaim(
        {
          matchId,
          answers: activeQuestions.map((q) => ({
            questionId: q.id,
            answer: (answers[q.id] ?? '').trim(),
          })),
          evidenceUrls,
        },
        idempotencyKey,
      ),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['claims'] });
      await queryClient.invalidateQueries({ queryKey: ['matches'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      notify({
        title:
          data.claim.status === 'rejected'
            ? t('claims.submittedRejectedTitle')
            : t('claims.submittedSuccessTitle'),
        variant: data.claim.status === 'rejected' ? 'warning' : 'success',
      });
      onOpenChange(false);
      void navigate('/student/claims');
    },
  });

  const handleEvidenceSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type as (typeof ALLOWED_MIME)[number])) {
      setUploadError('Use JPEG, PNG, or WebP images.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError('Evidence file must be 5 MB or smaller.');
      return;
    }
    event.target.value = '';
    setUploading(true);
    try {
      const res = await uploadClaimEvidence(file);
      setEvidenceUrls((prev) => [...prev, res.url].slice(0, 2));
    } catch (error) {
      setUploadError(error instanceof ApiError ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (event: React.SyntheticEvent) => {
    event.preventDefault();
    setValidationError(null);
    if (submitMutation.isPending) return;

    const missing = activeQuestions.some((q) => (answers[q.id] ?? '').trim().length < 2);
    if (missing) {
      setValidationError(t('claims.answerAllRequired'));
      return;
    }
    submitMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t('common.close')}>
        <DialogHeader>
          <DialogTitle>{t('claims.formTitle')}</DialogTitle>
          <DialogDescription>
            {itemTitle} · {t('claims.formSubtitle')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div className="flex items-start gap-2 rounded-[10px] border border-info/35 bg-info-surface/40 p-3 text-xs text-text-secondary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden="true" />
            <span>{t('claims.serverDecisionNotice')}</span>
          </div>

          {activeQuestions.map((q) => (
            <Input
              key={q.id}
              label={q.prompt}
              required
              value={answers[q.id] ?? ''}
              onChange={(e) => {
                setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
              }}
            />
          ))}

          <div className="space-y-2">
            <label
              htmlFor="claim-evidence-upload"
              className="block text-sm font-medium text-text-primary"
            >
              {t('claims.evidenceLabel')}
            </label>
            <label
              htmlFor="claim-evidence-upload"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-dashed border-border-strong bg-surface-muted/60 px-4 py-3 text-xs text-text-secondary hover:border-primary/70"
            >
              <UploadCloud className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{uploading ? t('common.loading') : t('claims.evidenceAction')}</span>
              <input
                id="claim-evidence-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleEvidenceSelect(e)}
                className="sr-only"
              />
            </label>
            {evidenceUrls.length > 0 ? (
              <Badge variant="success">
                {t('claims.evidenceAttached', { count: evidenceUrls.length })}
              </Badge>
            ) : null}
            {uploadError ? (
              <p role="alert" className="text-xs font-medium text-danger">
                {uploadError}
              </p>
            ) : null}
          </div>

          {validationError ? (
            <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-danger">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </p>
          ) : null}

          {submitMutation.error instanceof ApiError ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {submitMutation.error.message}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={submitMutation.isPending}>
              {t('claims.submitClaimButton')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
