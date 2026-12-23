import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Compass,
  Globe,
  Layers,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { fetchPublicShowcase } from '../api/showcase-api';

const LazyCampusRadar = React.lazy(() =>
  import('./CampusRadar').then((module) => ({
    default: module.CampusRadar,
  })),
);

export function LandingPage() {
  const { t } = useTranslation();

  const showcaseQuery = useQuery({
    queryKey: ['public', 'showcase'],
    queryFn: ({ signal }) => fetchPublicShowcase(signal),
  });

  return (
    <main id="main-content" className="bg-bg bg-grid-pattern">
      {/* Hero */}
      <section className="relative border-b border-border bg-radial-glow px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" icon={<Sparkles className="h-3 w-3" />}>
                {t('public.heroEyebrow')}
              </Badge>
              <Badge variant="default">{t('common.demoBadge')}</Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-5xl">
              {t('public.heroTitle')}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {t('public.heroSubtitle')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/student/report/lost" className={buttonVariants({ size: 'lg' })}>
                {t('public.ctaLost')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/student/report/found"
                className={buttonVariants({ variant: 'secondary', size: 'lg' })}
              >
                {t('public.ctaFound')}
              </Link>
              <Link to="/how-it-works" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
                {t('public.ctaExplore')}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <DataStateBoundary
              isLoading={showcaseQuery.isLoading}
              error={showcaseQuery.error}
              onRetry={() => void showcaseQuery.refetch()}
              loadingFallback={<Skeleton className="h-[380px] w-full rounded-[18px]" />}
            >
              {showcaseQuery.data ? (
                <React.Suspense fallback={<Skeleton className="h-[380px] w-full rounded-[18px]" />}>
                  <LazyCampusRadar markers={showcaseQuery.data.radarMarkers} />
                </React.Suspense>
              ) : null}
            </DataStateBoundary>
          </div>
        </div>
      </section>

      {/* Product Preview & Metrics */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-label-mono text-xs text-primary">Product Preview</p>
            <h2 className="mt-1 text-2xl font-bold text-text-primary sm:text-3xl">
              {t('public.sections.previewTitle')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-text-secondary">
              {t('public.sections.previewSubtitle')}
            </p>
          </div>
          <Badge variant="default">{t('common.demoBadge')}</Badge>
        </div>

        {showcaseQuery.data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>{t('public.metricsActiveZones')}</CardDescription>
                <CardTitle className="font-mono text-3xl text-primary">
                  {showcaseQuery.data.metrics.activeZones}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>{t('public.metricsMedianMatch')}</CardDescription>
                <CardTitle className="font-mono text-3xl text-text-primary">
                  {showcaseQuery.data.metrics.medianMatchMinutes}m
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>{t('public.metricsVerifiedRate')}</CardDescription>
                <CardTitle className="font-mono text-3xl text-success">
                  {showcaseQuery.data.metrics.verifiedHandoverRatePercent}%
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>{t('public.metricsLanguages')}</CardDescription>
                <CardTitle className="font-mono text-3xl text-secondary">
                  {showcaseQuery.data.metrics.supportedLanguages}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
        ) : null}
      </section>

      {/* AI Intelligence, How It Works, Smart Location, Security, Multilingual */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 pb-14 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="mt-2">{t('public.sections.aiTitle')}</CardTitle>
            <CardDescription>{t('public.sections.aiSubtitle')}</CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Compass className="h-5 w-5 text-secondary" aria-hidden="true" />
            <CardTitle className="mt-2">{t('public.sections.locationTitle')}</CardTitle>
            <CardDescription>{t('public.sections.locationSubtitle')}</CardDescription>
          </CardHeader>
        </Card>

        <Card id="security">
          <CardHeader>
            <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
            <CardTitle className="mt-2">{t('public.sections.securityTitle')}</CardTitle>
            <CardDescription>{t('public.sections.securitySubtitle')}</CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Layers className="h-5 w-5 text-info" aria-hidden="true" />
            <CardTitle className="mt-2">{t('public.sections.howTitle')}</CardTitle>
            <CardDescription>
              1. Report lost/found → 2. AI ranks candidate matches → 3. Claim & verify via QR + OTP.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Globe className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="mt-2">{t('public.sections.multilingualTitle')}</CardTitle>
            <CardDescription>{t('public.sections.multilingualSubtitle')}</CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Lock className="h-5 w-5 text-warning" aria-hidden="true" />
            <CardTitle className="mt-2">{t('public.sections.featureIndexTitle')}</CardTitle>
            <CardDescription>
              Unified wizard, draft saving, ID-card photo warnings, private verification notes, and
              role-guarded handovers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              to="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Explore full feature index
            </Link>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
