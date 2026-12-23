import * as React from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  SelectField,
  Stepper,
  type StepItem,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { useToast } from '@/app/providers/toast-context';
import { fetchTaxonomyLocations, type ItemType, type PublicItem } from '@/features/items';
import { LocationPicker } from '@/features/location';
import { ApiError } from '@/lib/api-client';
import { resolveValidationMessage } from '@/lib/validation-i18n';
import { submitReport, uploadItemPhoto } from '../api/reporting-api';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  ReportFormSchema,
  type ReportFormValues,
} from '../schemas/reporting';
import { useReportDraftStore } from '../stores/draft-store';

export type WizardStepId = 'info' | 'location' | 'time' | 'review';

export interface PluggableStepDefinition extends StepItem {
  id: WizardStepId | (string & {});
}

interface UploadEntry {
  localId: string;
  file: File;
  status: 'uploading' | 'done' | 'error';
  progress: number;
  url?: string;
  error?: string;
}

function toLocalDateTimeInputValue(isoOrEmpty: string | undefined): string {
  if (!isoOrEmpty) {
    const d = new Date(Date.now() - 15 * 60_000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  const d = new Date(isoOrEmpty);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export interface ReportWizardPageProps {
  type: ItemType;
  extraPostSubmitSteps?: readonly PluggableStepDefinition[];
  renderPostSubmitStep?: (report: PublicItem) => React.ReactNode;
  locationExtraSlot?: React.ReactNode;
}

export function ReportWizardPage({
  type,
  extraPostSubmitSteps = [],
  renderPostSubmitStep,
  locationExtraSlot,
}: ReportWizardPageProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const savedDraft = useReportDraftStore((s) => s.drafts[type]);
  const saveDraft = useReportDraftStore((s) => s.saveDraft);
  const clearDraft = useReportDraftStore((s) => s.clearDraft);

  const [stepIndex, setStepIndex] = React.useState(0);
  const [submittedReport, setSubmittedReport] = React.useState<PublicItem | null>(null);
  const [uploads, setUploads] = React.useState<UploadEntry[]>([]);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [idempotencyKey] = React.useState(() => `${type}-${crypto.randomUUID()}`);
  const [initialObservedAt] = React.useState(() =>
    new Date(Date.now() - 15 * 60_000).toISOString(),
  );

  const taxonomyQuery = useQuery({
    queryKey: ['taxonomy', 'locations'],
    queryFn: ({ signal }) => fetchTaxonomyLocations(signal),
  });

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(ReportFormSchema),
    mode: 'onBlur',
    defaultValues: {
      type,
      title: savedDraft.title ?? '',
      description: savedDraft.description ?? '',
      category: savedDraft.category ?? 'electronics',
      privateDetail: savedDraft.privateDetail ?? '',
      campusId: savedDraft.campusId ?? 'campus-north',
      buildingId: savedDraft.buildingId ?? 'bldg-cs',
      floorId: savedDraft.floorId ?? 'fl-cs-1',
      roomId: savedDraft.roomId ?? 'rm-cs-101',
      outdoorPin: savedDraft.outdoorPin,
      locationPhotoUrl: savedDraft.locationPhotoUrl,
      observedAt: savedDraft.observedAt ?? initialObservedAt,
      photoUrls: savedDraft.photoUrls ?? [],
    },
  });

  const watched = useWatch({ control: form.control });

  React.useEffect(() => {
    saveDraft(type, {
      title: watched.title,
      description: watched.description,
      category: watched.category,
      privateDetail: watched.privateDetail,
      campusId: watched.campusId,
      buildingId: watched.buildingId,
      floorId: watched.floorId,
      roomId: watched.roomId,
      outdoorPin: watched.outdoorPin as ReportFormValues['outdoorPin'],
      locationPhotoUrl: watched.locationPhotoUrl,
      observedAt: watched.observedAt,
      photoUrls: watched.photoUrls?.filter((u): u is string => typeof u === 'string'),
    });
  }, [saveDraft, type, watched]);

  const submitMutation = useMutation({
    mutationFn: (values: ReportFormValues) => submitReport(values, idempotencyKey),
    onSuccess: async (data) => {
      clearDraft(type);
      await queryClient.invalidateQueries({ queryKey: ['items'] });
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      notify({
        title: t('reporting.submitSuccess'),
        variant: 'success',
      });
      if (renderPostSubmitStep) {
        setSubmittedReport(data.item);
        setStepIndex(4);
      } else {
        void navigate('/student/reports');
      }
    },
  });

  const campuses = taxonomyQuery.data?.campuses ?? [];
  const selectedCampusId = watched.campusId;
  const selectedBuildingId = watched.buildingId;
  const selectedFloorId = watched.floorId;

  const selectedCampus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0];
  const buildings = selectedCampus?.buildings ?? [];
  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId) ?? buildings[0];
  const floors = selectedBuilding?.floors ?? [];
  const selectedFloor = floors.find((f) => f.id === selectedFloorId) ?? floors[0];
  const rooms = selectedFloor?.rooms ?? [];

  const steps: PluggableStepDefinition[] = [
    { id: 'info', label: t('reporting.stepInfo') },
    { id: 'location', label: t('reporting.stepLocation') },
    { id: 'time', label: t('reporting.stepTime') },
    { id: 'review', label: t('reporting.stepReview') },
    ...extraPostSubmitSteps,
  ];

  const startUpload = async (file: File, existingId?: string) => {
    const localId =
      existingId ?? `${file.name}-${String(Date.now())}-${Math.random().toString(36).slice(2, 6)}`;

    setUploads((prev) => {
      const next = prev.filter((u) => u.localId !== localId);
      return [...next, { localId, file, status: 'uploading', progress: 45 }];
    });

    try {
      const uploaded = await uploadItemPhoto(file);
      setUploads((prev) =>
        prev.map((u) =>
          u.localId === localId ? { ...u, status: 'done', progress: 100, url: uploaded.url } : u,
        ),
      );
      const currentUrls = form.getValues('photoUrls');
      if (!currentUrls.includes(uploaded.url)) {
        form.setValue('photoUrls', [...currentUrls, uploaded.url], { shouldValidate: true });
      }
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Upload failed. Please retry.';
      setUploads((prev) =>
        prev.map((u) =>
          u.localId === localId ? { ...u, status: 'error', progress: 0, error: message } : u,
        ),
      );
    }
  };

  const handleFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const currentCount = uploads.filter((u) => u.status !== 'error').length;
    const selected = Array.from(fileList);
    if (currentCount + selected.length > 3) {
      setUploadError('You can attach at most 3 photos per report.');
      return;
    }

    for (const file of selected) {
      if (
        !ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])
      ) {
        setUploadError(`Unsupported file type (${file.name}). Use JPEG, PNG, or WebP.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setUploadError(`File too large (${file.name}). Maximum allowed size is 5 MB.`);
        continue;
      }
      void startUpload(file);
    }
    event.target.value = '';
  };

  const handleNextStep = async () => {
    let fieldsToValidate: (keyof ReportFormValues)[] = [];
    if (stepIndex === 0) {
      fieldsToValidate =
        type === 'found'
          ? ['title', 'category', 'description', 'privateDetail']
          : ['title', 'category', 'description'];
    } else if (stepIndex === 1) {
      fieldsToValidate = ['campusId', 'buildingId', 'floorId', 'roomId'];
    } else if (stepIndex === 2) {
      fieldsToValidate = ['observedAt'];
    }

    const valid = await form.trigger(fieldsToValidate);
    if (valid) {
      setStepIndex((idx) => Math.min(3, idx + 1));
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (submitMutation.isPending) return;
    await submitMutation.mutateAsync(values);
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant={type === 'lost' ? 'primary' : 'success'}>{type.toUpperCase()}</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {type === 'lost' ? t('reporting.lostTitle') : t('reporting.foundTitle')}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {type === 'lost' ? t('reporting.lostSubtitle') : t('reporting.foundSubtitle')}
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            clearDraft(type);
            form.reset({
              type,
              title: '',
              description: '',
              category: 'electronics',
              privateDetail: '',
              campusId: 'campus-north',
              buildingId: 'bldg-cs',
              floorId: 'fl-cs-1',
              roomId: 'rm-cs-101',
              observedAt: new Date(Date.now() - 15 * 60_000).toISOString(),
              photoUrls: [],
            });
            setUploads([]);
            setStepIndex(0);
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t('reporting.discardDraft')}
        </Button>
      </div>

      <Stepper
        steps={steps}
        currentStepIndex={stepIndex}
        onStepSelect={submittedReport ? undefined : setStepIndex}
      />

      <DataStateBoundary
        isLoading={taxonomyQuery.isLoading}
        error={taxonomyQuery.error}
        onRetry={() => void taxonomyQuery.refetch()}
      >
        <form onSubmit={(e) => void onSubmit(e)} noValidate>
          <Card>
            <CardHeader>
              <CardTitle>{steps[stepIndex]?.label}</CardTitle>
              <CardDescription>
                Step {stepIndex + 1} of {steps.length}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {stepIndex === 4 && submittedReport && renderPostSubmitStep
                ? renderPostSubmitStep(submittedReport)
                : null}
              {stepIndex === 0 ? (
                <>
                  <div className="flex items-start gap-2.5 rounded-[12px] border border-warning/40 bg-warning-surface/60 p-3.5 text-xs text-warning">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">{t('reporting.idWarningTitle')}</p>
                      <p className="mt-0.5 text-text-secondary">{t('reporting.idWarningBody')}</p>
                    </div>
                  </div>

                  <Input
                    label={t('reporting.fieldTitle')}
                    placeholder="e.g. Matte black Dell USB-C adapter"
                    required
                    error={form.formState.errors.title?.message}
                    {...form.register('title')}
                  />

                  <Controller
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <SelectField
                        label={t('reporting.fieldCategory')}
                        value={field.value}
                        onValueChange={field.onChange}
                        options={
                          taxonomyQuery.data?.categories.map((c) => ({
                            value: c.id,
                            label: t(c.labelKey),
                          })) ?? []
                        }
                        error={form.formState.errors.category?.message}
                        required
                      />
                    )}
                  />

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="report-description"
                      className="text-sm font-medium text-text-primary"
                    >
                      {t('reporting.fieldDescription')} <span className="text-primary">*</span>
                    </label>
                    <textarea
                      id="report-description"
                      rows={4}
                      aria-invalid={form.formState.errors.description ? true : undefined}
                      className="w-full rounded-[12px] border border-border-strong bg-surface-muted px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted/80"
                      placeholder="Describe brand, color, condition, or accessories visible on the outside..."
                      {...form.register('description')}
                    />
                    {form.formState.errors.description ? (
                      <p role="alert" className="text-xs font-medium text-danger">
                        {resolveValidationMessage(t, form.formState.errors.description.message)}
                      </p>
                    ) : null}
                  </div>

                  {type === 'found' ? (
                    <Input
                      label={t('reporting.fieldPrivateDetail')}
                      hint={t('reporting.fieldPrivateHint')}
                      placeholder="e.g. Blue sticker inside lid or lock-screen wallpaper"
                      required
                      error={form.formState.errors.privateDetail?.message}
                      {...form.register('privateDetail')}
                    />
                  ) : null}

                  <div className="space-y-3">
                    <label
                      htmlFor="report-photo-upload"
                      className="block text-sm font-medium text-text-primary"
                    >
                      {t('reporting.uploadLabel')}
                    </label>
                    <label
                      htmlFor="report-photo-upload"
                      className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-border-strong bg-surface-muted/60 px-4 py-6 text-center hover:border-primary/70"
                    >
                      <UploadCloud className="h-6 w-6 text-primary" aria-hidden="true" />
                      <span className="text-xs text-text-secondary">
                        Choose JPEG, PNG, or WebP files (max 5 MB each)
                      </span>
                      <input
                        id="report-photo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleFilesSelected}
                        className="sr-only"
                      />
                    </label>

                    {uploadError ? (
                      <p role="alert" className="text-xs font-medium text-danger">
                        {uploadError}
                      </p>
                    ) : null}

                    {uploads.length > 0 ? (
                      <ul className="space-y-2">
                        {uploads.map((item) => (
                          <li
                            key={item.localId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-border bg-surface-muted px-3 py-2 text-xs"
                          >
                            <span className="truncate font-medium text-text-primary">
                              {item.file.name}
                            </span>
                            {item.status === 'uploading' ? (
                              <span className="font-mono text-primary">
                                Uploading {item.progress}%
                              </span>
                            ) : item.status === 'done' ? (
                              <Badge variant="success">Uploaded</Badge>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-danger">{item.error}</span>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => void startUpload(item.file, item.localId)}
                                >
                                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                  {t('reporting.uploadRetry')}
                                </Button>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </>
              ) : null}

              {stepIndex === 1 ? (
                <div className="space-y-4">
                  <LocationPicker
                    campuses={campuses}
                    campusId={watched.campusId ?? ''}
                    buildingId={watched.buildingId ?? ''}
                    floorId={watched.floorId ?? ''}
                    roomId={watched.roomId ?? ''}
                    outdoorPin={watched.outdoorPin as ReportFormValues['outdoorPin']}
                    locationPhotoUrl={watched.locationPhotoUrl}
                    isFoundReport={type === 'found'}
                    errors={{
                      campusId: form.formState.errors.campusId?.message,
                      buildingId: form.formState.errors.buildingId?.message,
                      floorId: form.formState.errors.floorId?.message,
                      roomId: form.formState.errors.roomId?.message,
                    }}
                    onHierarchyChange={(next) => {
                      form.setValue('campusId', next.campusId, { shouldValidate: true });
                      form.setValue('buildingId', next.buildingId, { shouldValidate: true });
                      form.setValue('floorId', next.floorId, { shouldValidate: true });
                      form.setValue('roomId', next.roomId, { shouldValidate: true });
                    }}
                    onOutdoorPinChange={(pin) => {
                      form.setValue('outdoorPin', pin, { shouldValidate: true });
                    }}
                    onLocationPhotoChange={(url) => {
                      form.setValue('locationPhotoUrl', url, { shouldValidate: true });
                    }}
                    uploadPhoto={uploadItemPhoto}
                  />
                  {locationExtraSlot}
                </div>
              ) : null}

              {stepIndex === 2 ? (
                <Input
                  label={t('reporting.observedAtLabel')}
                  type="datetime-local"
                  value={toLocalDateTimeInputValue(watched.observedAt)}
                  onChange={(e) => {
                    const parsed = e.target.value ? new Date(e.target.value) : null;
                    form.setValue(
                      'observedAt',
                      parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : '',
                      { shouldValidate: true },
                    );
                  }}
                  hint={t('reporting.observedAtHint')}
                  error={form.formState.errors.observedAt?.message}
                  required
                />
              ) : null}

              {stepIndex === 3 ? (
                <div className="space-y-3 rounded-[12px] border border-border bg-surface-muted/80 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-text-primary">{watched.title}</span>
                    <Badge variant="info">
                      {t(`categories.${watched.category ?? 'electronics'}`)}
                    </Badge>
                  </div>
                  <p className="text-text-secondary">{watched.description}</p>
                  {type === 'found' && watched.privateDetail ? (
                    <p className="text-xs text-warning">
                      Private verification note recorded (hidden from public view).
                    </p>
                  ) : null}
                  <p className="text-xs text-text-muted">
                    {selectedCampus?.name} · {selectedBuilding?.name} · {selectedFloor?.name} ·{' '}
                    {rooms.find((r) => r.id === watched.roomId)?.name}
                  </p>
                  <p className="text-xs text-text-muted">
                    {watched.observedAt ? new Date(watched.observedAt).toLocaleString() : ''}
                  </p>
                </div>
              ) : null}

              {submitMutation.error instanceof ApiError ? (
                <p
                  role="alert"
                  className="rounded-[10px] border border-danger/40 bg-danger-surface px-3 py-2 text-xs font-medium text-danger"
                >
                  {submitMutation.error.message}
                </p>
              ) : null}
            </CardContent>
            {stepIndex < 4 ? (
              <CardFooter className="justify-between">
                <Button
                  type="button"
                  variant="outline"
                  disabled={stepIndex === 0 || submitMutation.isPending}
                  onClick={() => {
                    setStepIndex((idx) => Math.max(0, idx - 1));
                  }}
                >
                  {t('common.back')}
                </Button>
                {stepIndex < 3 ? (
                  <Button key="next-step-btn" type="button" onClick={() => void handleNextStep()}>
                    {t('common.next')}
                  </Button>
                ) : (
                  <Button key="submit-report-btn" type="submit" loading={submitMutation.isPending}>
                    {t('reporting.submitReport')}
                  </Button>
                )}
              </CardFooter>
            ) : null}
          </Card>
        </form>
      </DataStateBoundary>
    </div>
  );
}
