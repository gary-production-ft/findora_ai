import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Calendar, Eye, Info, MapPin, ShieldAlert, Sparkles } from 'lucide-react';
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  SelectField,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { fetchMatches } from '../api/matches-api';

function SignalBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="font-mono text-text-primary">{value}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${String(Math.min(100, Math.max(0, value)))}%` }}
        />
      </div>
    </div>
  );
}

export function MatchesListPage() {
  const { t, i18n } = useTranslation();
  const [statusFilter, setStatusFilter] = React.useState('all');

  const matchesQuery = useQuery({
    queryKey: ['matches', 'list', { status: statusFilter }],
    queryFn: ({ signal }) => fetchMatches({ status: statusFilter }, signal),
  });

  const matches = matchesQuery.data?.matches ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {t('matches.listTitle')}
            </h1>
            <Badge variant="default">{t('common.demoBadge')}</Badge>
          </div>
          <p className="mt-1 text-sm text-text-secondary">{t('matches.listSubtitle')}</p>
        </div>

        <div className="w-full sm:w-56">
          <SelectField
            label={t('matches.statusFilterLabel')}
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'suggested', label: t('matches.status.suggested') },
              { value: 'reviewing', label: t('matches.status.reviewing') },
              { value: 'claimed', label: t('matches.status.claimed') },
            ]}
          />
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-[12px] border border-info/35 bg-info-surface/40 px-4 py-3 text-xs text-text-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden="true" />
        <span>{t('dashboard.recentMatchesDisclaimer')}</span>
      </div>

      <DataStateBoundary
        isLoading={matchesQuery.isLoading}
        error={matchesQuery.error}
        isEmpty={matches.length === 0}
        onRetry={() => void matchesQuery.refetch()}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {matches.map((match) => (
            <Card key={match.matchId} className="flex flex-col justify-between overflow-hidden">
              {match.foundItem.photoUrls[0] ? (
                <img
                  src={match.foundItem.photoUrls[0]}
                  alt={match.foundItem.title}
                  className="h-44 w-full border-b border-border object-cover"
                  loading="lazy"
                />
              ) : null}
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="primary" icon={<Sparkles className="h-3 w-3" />}>
                    {t('matches.rankingScoreLabel')}: {match.rankingScore}/100
                  </Badge>
                  <Badge variant="default">{t(`categories.${match.foundItem.category}`)}</Badge>
                </div>
                <CardTitle className="mt-2">{match.foundItem.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {match.foundItem.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2.5 rounded-[12px] border border-border bg-surface-muted/70 p-3.5">
                  <SignalBar
                    label={t('matches.signalImage')}
                    value={match.signals.imageSimilarity}
                  />
                  <SignalBar label={t('matches.signalText')} value={match.signals.textRelevance} />
                  <SignalBar
                    label={t('matches.signalLocation')}
                    value={match.signals.locationCompatibility}
                  />
                </div>

                <div className="space-y-1 text-xs text-text-secondary">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      {match.foundItem.campusName} · {match.foundItem.buildingName}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                    <span>
                      {new Intl.DateTimeFormat(i18n.language, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(match.foundItem.observedAt))}
                    </span>
                  </p>
                </div>
              </CardContent>

              <CardFooter className="justify-between">
                <Link
                  to={`/student/matches/${match.matchId}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('matches.viewDetails')}
                </Link>
                <Link
                  to={`/student/matches/${match.matchId}?claim=1`}
                  className={buttonVariants({ size: 'sm' })}
                >
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('matches.submitClaim')}
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </DataStateBoundary>
    </div>
  );
}
