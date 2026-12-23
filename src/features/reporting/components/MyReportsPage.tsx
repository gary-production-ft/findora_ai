import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Pencil, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  SelectField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { useToast } from '@/app/providers/toast-context';
import { fetchTaxonomyLocations, type PublicItem } from '@/features/items';
import { fetchMyReports, updateReport, withdrawReport } from '../api/reporting-api';
import { UpdateReportSchema, type UpdateReportValues } from '../schemas/reporting';

export function MyReportsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [editingItem, setEditingItem] = React.useState<PublicItem | null>(null);
  const [withdrawTarget, setWithdrawTarget] = React.useState<PublicItem | null>(null);

  const reportsQuery = useQuery({
    queryKey: ['reports', 'mine'],
    queryFn: ({ signal }) => fetchMyReports(signal),
  });

  const taxonomyQuery = useQuery({
    queryKey: ['taxonomy', 'locations'],
    queryFn: ({ signal }) => fetchTaxonomyLocations(signal),
  });

  const editForm = useForm<UpdateReportValues>({
    resolver: zodResolver(UpdateReportSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'electronics',
    },
  });

  React.useEffect(() => {
    if (editingItem) {
      editForm.reset({
        title: editingItem.title,
        description: editingItem.description,
        category: editingItem.category,
      });
    }
  }, [editForm, editingItem]);

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpdateReportValues }) =>
      updateReport(id, values),
    onSuccess: async () => {
      setEditingItem(null);
      await queryClient.invalidateQueries({ queryKey: ['reports', 'mine'] });
      await queryClient.invalidateQueries({ queryKey: ['items'] });
      notify({ title: 'Report updated', variant: 'success' });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => withdrawReport(id),
    onSuccess: async () => {
      setWithdrawTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['reports', 'mine'] });
      await queryClient.invalidateQueries({ queryKey: ['items'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      notify({ title: 'Report withdrawn', variant: 'info' });
    },
  });

  const reports = reportsQuery.data?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {t('reporting.myReportsTitle')}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">{t('reporting.myReportsSubtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/student/report/lost" className={buttonVariants({ size: 'sm' })}>
            {t('shell.reportLost')}
          </Link>
          <Link
            to="/student/report/found"
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            {t('shell.reportFound')}
          </Link>
        </div>
      </div>

      <DataStateBoundary
        isLoading={reportsQuery.isLoading}
        error={reportsQuery.error}
        isEmpty={reports.length === 0}
        onRetry={() => void reportsQuery.refetch()}
      >
        <Card>
          <CardHeader>
            <CardTitle>{t('shell.myReports')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-mono text-xs">{report.referenceCode}</TableCell>
                    <TableCell>
                      <Badge variant={report.type === 'lost' ? 'primary' : 'success'}>
                        {report.type.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-text-primary">
                      <Link to={`/student/items/${report.id}`} className="hover:underline">
                        {report.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant={report.status === 'withdrawn' ? 'danger' : 'info'}>
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={report.status === 'withdrawn'}
                          onClick={() => {
                            setEditingItem(report);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('reporting.editReport')}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={report.status === 'withdrawn'}
                          onClick={() => {
                            setWithdrawTarget(report);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('reporting.withdrawReport')}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </DataStateBoundary>

      <Dialog
        open={Boolean(editingItem)}
        onOpenChange={(open) => {
          if (!open) setEditingItem(null);
        }}
      >
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <DialogTitle>{t('reporting.editReport')}</DialogTitle>
            <DialogDescription>{editingItem?.referenceCode}</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              void editForm.handleSubmit(async (values) => {
                if (!editingItem) return;
                await updateMutation.mutateAsync({ id: editingItem.id, values });
              })(e);
            }}
            className="mt-4 space-y-4"
          >
            <Input
              label={t('reporting.fieldTitle')}
              error={editForm.formState.errors.title?.message}
              {...editForm.register('title')}
            />
            <Controller
              control={editForm.control}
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
                />
              )}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-desc" className="text-sm font-medium text-text-primary">
                {t('reporting.fieldDescription')}
              </label>
              <textarea
                id="edit-desc"
                rows={3}
                className="w-full rounded-[12px] border border-border-strong bg-surface-muted px-3 py-2 text-sm text-text-primary"
                {...editForm.register('description')}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingItem(null);
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" loading={updateMutation.isPending}>
                {t('common.save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(withdrawTarget)}
        onOpenChange={(open) => {
          if (!open) setWithdrawTarget(null);
        }}
      >
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <DialogTitle>{t('reporting.withdrawConfirmTitle')}</DialogTitle>
            <DialogDescription>{t('reporting.withdrawConfirmBody')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setWithdrawTarget(null);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              loading={withdrawMutation.isPending}
              onClick={() => {
                if (withdrawTarget) {
                  void withdrawMutation.mutateAsync(withdrawTarget.id);
                }
              }}
            >
              {t('reporting.withdrawReport')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
