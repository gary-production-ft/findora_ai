import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Calendar, Compass, Info, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { useToast } from '@/app/providers/toast-context';
import { fetchMatchById } from '../api/matches-api';

export function MatchDetailPage() {
  const { t, i18n } = useTranslation();
  const { matchId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();

  const claimIntent = searchParams.get('claim') === '1';

  const matchQuery = useQuery({
    queryKey: ['matches', 'detail', matchId],
    queryFn: ({ signal }) => fetchMatchById(matchId, signal),
    enabled: matchId.length > 0,
  });

  const match = matchQuery.data?.match;

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/student/matches" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('matches.backToMatches')}
      </Link>

      <DataStateBoundary
        isLoading={matchQuery.isLoading}
        error={matchQuery.error}
        isEmpty={!match}
        onRetry={() => void matchQuery.refetch()}
      >
        {match ? (
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary" icon={<Sparkles className="h-3.5 w-3.5" />}>
                      {t('matches.rankingScoreLabel')}: {match.rankingScore}/100
                    </Badge>
                    <Badge variant="info" icon={<Compass className="h-3.5 w-3.5" />}>
                      {t('matches.distanceLabel', { meters: match.distanceMeters })}
                    </Badge>
                    <Badge variant="default">
                      {t('matches.signalLocation')}: {match.signals.locationCompatibility}%
                    </Badge>
                    {match.isDemo ? <Badge variant="default">{t('common.demoBadge')}</Badge> : null}
                  </div>
                  <CardTitle className="text-2xl">{t('matches.detailTitle')}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 text-info" aria-hidden="true" />
                    <span>{t('dashboard.recentMatchesDisclaimer')}</span>
                  </CardDescription>
                </div>

                <Button
                  onClick={() => {
                    setSearchParams({ claim: '1' });
                    notify({
                      title: t('matches.claimScheduledNoticeTitle'),
                      description: t('matches.claimScheduledNoticeBody'),
                      variant: 'info',
                    });
                  }}
                >
                  {t('matches.submitClaim')}
                </Button>
              </CardHeader>
            </Card>

            {claimIntent ? (
              <div
                role="status"
                className="rounded-[14px] border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-text-primary"
              >
                {t('matches.claimScheduledNoticeBody')}
              </div>
            ) : null}

            {/* Side-by-side comparison */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[
                {
                  label: t('matches.yourLostItem'),
                  item: match.lostItem,
                  variant: 'primary' as const,
                },
                {
                  label: t('matches.foundCandidate'),
                  item: match.foundItem,
                  variant: 'success' as const,
                },
              ].map(({ label, item, variant }) => (
                <Card key={item.id} className="overflow-hidden">
                  {item.photoUrls[0] ? (
                    <img
                      src={item.photoUrls[0]}
                      alt={item.title}
                      className="h-48 w-full border-b border-border object-cover"
                    />
                  ) : null}
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={variant}>{label}</Badge>
                      <span className="font-mono text-xs text-text-muted">
                        {item.referenceCode}
                      </span>
                    </div>
                    <CardTitle className="mt-2">{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1.5 text-xs text-text-secondary">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        {item.campusName} · {item.buildingName}
                        {item.canViewPreciseLocation && item.roomName ? ` · ${item.roomName}` : ''}
                      </span>
                    </p>
                    {item.canViewPreciseLocation && item.outdoorPin ? (
                      <p className="font-mono text-[11px] text-info">
                        {t('location.coordinatesDisplay', {
                          lat: item.outdoorPin.lat.toFixed(5),
                          lng: item.outdoorPin.lng.toFixed(5),
                        })}
                      </p>
                    ) : (
                      <p className="text-[11px] text-text-muted">
                        {t('location.preciseRestrictedNote')}
                      </p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <Calendar
                        className="h-3.5 w-3.5 shrink-0 text-text-muted"
                        aria-hidden="true"
                      />
                      <span>{formatDate(item.observedAt)}</span>
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Server-returned signal explanations */}
            <Card>
              <CardHeader>
                <CardTitle>{t('matches.whyMatchedTitle')}</CardTitle>
                <CardDescription>{t('matches.whyMatchedSubtitle')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {match.signalExplanations.map((entry) => (
                  <div
                    key={entry.channel}
                    className="flex flex-col gap-2 rounded-[12px] border border-border bg-surface-muted/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <span className="font-label-mono text-[11px] text-primary">
                        {t(`matches.channels.${entry.channel}`)}
                      </span>
                      <p className="text-sm text-text-primary">{entry.summary}</p>
                    </div>
                    <Badge variant="info" className="w-fit shrink-0 font-mono">
                      {entry.score}/100
                    </Badge>
                  </div>
                ))}

                <div className="flex items-start gap-2.5 rounded-[12px] border border-success/30 bg-success-surface/40 px-4 py-3 text-xs text-text-secondary">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span>{t('items.privacyBanner')}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </DataStateBoundary>
    </div>
  );
}
