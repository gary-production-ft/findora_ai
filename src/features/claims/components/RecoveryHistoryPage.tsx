import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, MapPin } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { fetchRecoveryHistory } from '../api/claims-api';

export function RecoveryHistoryPage() {
  const { t, i18n } = useTranslation();

  const historyQuery = useQuery({
    queryKey: ['recovery-history'],
    queryFn: ({ signal }) => fetchRecoveryHistory(signal),
  });

  const recoveries = historyQuery.data?.recoveries ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {t('shell.recoveryHistory')}
          </h1>
          <Badge variant="default">{t('common.demoBadge')}</Badge>
        </div>
        <p className="text-sm text-text-secondary">{t('claims.recoverySubtitle')}</p>
      </div>

      <DataStateBoundary
        isLoading={historyQuery.isLoading}
        error={historyQuery.error}
        isEmpty={recoveries.length === 0}
        onRetry={() => void historyQuery.refetch()}
        emptyProps={{
          title: t('claims.recoveryEmptyTitle'),
          description: t('claims.recoveryEmptyBody'),
        }}
      >
        <Card>
          <CardHeader>
            <CardTitle>{t('claims.recoveryTableTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Verification</TableHead>
                  <TableHead>Confirmed at</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recoveries.map((rec) => (
                  <TableRow key={rec.recoveryId}>
                    <TableCell className="font-mono text-xs">{rec.referenceCode}</TableCell>
                    <TableCell className="font-medium text-text-primary">{rec.itemTitle}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 text-xs">
                        <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        {rec.campusName} · {rec.buildingName}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" icon={<CheckCircle2 className="h-3 w-3" />}>
                        {rec.verificationMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {new Intl.DateTimeFormat(i18n.language, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(rec.completedAt))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </DataStateBoundary>
    </div>
  );
}
