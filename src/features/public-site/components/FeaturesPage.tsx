import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';

const CAPABILITIES = [
  {
    phase: 'Phase 1',
    title: 'Unified Lost & Found Wizard',
    summary:
      'Single pluggable workflow for lost and found submissions with MIME/size validation, draft recovery, and future-date rejection.',
  },
  {
    phase: 'Phase 1',
    title: 'Privacy-First Item Views',
    summary:
      'Contact details never leave the server; found reports keep one private verification clue hidden until claim review.',
  },
  {
    phase: 'Phase 2',
    title: 'Signal-Based AI Matching & Search',
    summary:
      'Async AI matching jobs rank candidates using image, text, campus zone, and timing signals without pretending certainty.',
  },
  {
    phase: 'Phase 2',
    title: 'QR + OTP Server-Verified Handovers',
    summary:
      'Single-use expiring QR tokens paired with server-issued OTP checks before recovery history updates.',
  },
] as const;

export function FeaturesPage() {
  const { t } = useTranslation();

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2">
        <Badge variant="primary">{t('nav.features')}</Badge>
        <h1 className="text-3xl font-bold text-text-primary">
          {t('public.sections.featureIndexTitle')}
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          {t('public.sections.previewSubtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {CAPABILITIES.map((cap) => (
          <Card key={cap.title}>
            <CardHeader>
              <Badge variant="info" className="w-fit" icon={<CheckCircle2 className="h-3 w-3" />}>
                {cap.phase}
              </Badge>
              <CardTitle className="mt-2">{cap.title}</CardTitle>
              <CardDescription>{cap.summary}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/register" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                {t('nav.register')}
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
