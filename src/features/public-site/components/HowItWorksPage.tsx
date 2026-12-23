import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  buttonVariants,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';

const STEPS = [
  {
    step: '01',
    title: 'Report with privacy built in',
    description:
      'Submit lost or found details using the campus taxonomy. Found reports store a private verification clue hidden from public feeds.',
  },
  {
    step: '02',
    title: 'Review ranked candidate matches',
    description:
      'Findora ranks candidate matches using server-computed visual, text, spatial, and temporal signals—never claiming ownership certainty.',
  },
  {
    step: '03',
    title: 'Verify ownership & complete handover',
    description:
      'Claims move through server-owned states and conclude with a dual-verified QR scan and OTP confirmation.',
  },
] as const;

export function HowItWorksPage() {
  const { t } = useTranslation();

  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary">{t('nav.howItWorks')}</Badge>
        <h1 className="text-3xl font-bold text-text-primary">{t('public.sections.howTitle')}</h1>
      </div>

      <div className="space-y-4">
        {STEPS.map((item) => (
          <Card key={item.step}>
            <CardHeader>
              <span className="font-label-mono text-xs text-primary">STEP {item.step}</span>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/student/report/lost" className={buttonVariants()}>
          {t('public.ctaLost')}
        </Link>
        <Link to="/student/report/found" className={buttonVariants({ variant: 'secondary' })}>
          {t('public.ctaFound')}
        </Link>
      </div>
    </main>
  );
}
