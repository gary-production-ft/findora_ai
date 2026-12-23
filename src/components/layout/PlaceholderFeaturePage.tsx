import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Clock3 } from 'lucide-react';
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';

export interface PlaceholderFeaturePageProps {
  title: string;
  description?: string;
}

export function PlaceholderFeaturePage({ title, description }: PlaceholderFeaturePageProps) {
  const { t } = useTranslation();

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <Badge variant="info" icon={<Clock3 className="h-3 w-3" />} className="w-fit">
          {t('shell.placeholderBadge')}
        </Badge>
        <CardTitle className="mt-2 text-2xl">{title}</CardTitle>
        <CardDescription>{description ?? t('shell.placeholderDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link to="/student" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
          {t('shell.overview')}
        </Link>
      </CardContent>
    </Card>
  );
}
