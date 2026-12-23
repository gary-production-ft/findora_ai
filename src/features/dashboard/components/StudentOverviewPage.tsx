import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Info, PlusCircle, Sparkles } from 'lucide-react';
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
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
import { fetchDashboardOverview } from '../api/dashboard-api';

export function StudentOverviewPage() {
  const { t } = useTranslation();

  const overviewQuery = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: ({ signal }) => fetchDashboardOverview(signal),
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-label-mono text-xs text-primary">{t('dashboard.eyebrow')}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {t('dashboard.title')}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">{t('dashboard.subtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/student/report/lost" className={buttonVariants()}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            {t('public.ctaLost')}
          </Link>
          <Link to="/student/report/found" className={buttonVariants({ variant: 'secondary' })}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            {t('public.ctaFound')}
          </Link>
        </div>
      </div>

      <DataStateBoundary
        isLoading={overviewQuery.isLoading}
        error={overviewQuery.error}
        onRetry={() => void overviewQuery.refetch()}
      >
        {overviewQuery.data ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader>
                  <CardDescription>{t('dashboard.kpiReports')}</CardDescription>
                  <CardTitle className="font-mono text-3xl text-text-primary">
                    {overviewQuery.data.kpis.myReports}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardDescription>{t('dashboard.kpiMatches')}</CardDescription>
                  <CardTitle className="font-mono text-3xl text-primary">
                    {overviewQuery.data.kpis.potentialMatches}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardDescription>{t('dashboard.kpiClaims')}</CardDescription>
                  <CardTitle className="font-mono text-3xl text-warning">
                    {overviewQuery.data.kpis.pendingClaims}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardDescription>{t('dashboard.kpiRecovered')}</CardDescription>
                  <CardTitle className="font-mono text-3xl text-success">
                    {overviewQuery.data.kpis.recoveredItems}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>{t('dashboard.recentMatchesTitle')}</CardTitle>
                    <Badge variant="default">{t('common.demoBadge')}</Badge>
                  </div>
                  <CardDescription className="mt-1 flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 text-info" aria-hidden="true" />
                    <span>{t('dashboard.recentMatchesDisclaimer')}</span>
                  </CardDescription>
                </div>
                <Link
                  to="/student/items"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  {t('dashboard.viewAllItems')}
                </Link>
              </CardHeader>
              <CardContent>
                {overviewQuery.data.recentMatches.length === 0 ? (
                  <p className="text-sm text-text-muted">{t('states.emptyDescription')}</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref</TableHead>
                        <TableHead>Matched item</TableHead>
                        <TableHead>Campus</TableHead>
                        <TableHead>Ranking score</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overviewQuery.data.recentMatches.map((match) => (
                        <TableRow key={match.matchId}>
                          <TableCell className="font-mono text-xs">
                            {match.lostReferenceCode}
                          </TableCell>
                          <TableCell className="font-medium text-text-primary">
                            {match.foundItemTitle}
                          </TableCell>
                          <TableCell>{match.campusName}</TableCell>
                          <TableCell>
                            <Badge variant="primary" icon={<Sparkles className="h-3 w-3" />}>
                              Rank {match.rankingScore}/100
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="info">{match.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        ) : null}
      </DataStateBoundary>
    </div>
  );
}
