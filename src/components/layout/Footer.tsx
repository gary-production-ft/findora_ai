import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border bg-surface-muted/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-text-primary">{t('brand.name')}</span>
            <Badge variant="default">{t('common.demoBadge')}</Badge>
          </div>
          <p className="text-xs text-text-muted">{t('public.footer.copyright')}</p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap gap-5 text-sm text-text-secondary"
        >
          <Link to="/features" className="hover:text-text-primary">
            {t('public.footer.about')}
          </Link>
          <Link to="/how-it-works" className="hover:text-text-primary">
            {t('public.footer.support')}
          </Link>
          <a href="#security" className="hover:text-text-primary">
            {t('public.footer.privacy')}
          </a>
          <a href="mailto:support@findora.campus.edu" className="hover:text-text-primary">
            {t('public.footer.contact')}
          </a>
        </nav>
      </div>
    </footer>
  );
}
