import { Link, NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Compass, Menu } from 'lucide-react';
import {
  Button,
  buttonVariants,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui';
import { useSession } from '@/features/auth';
import { cn } from '@/lib/cn';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useSession();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-[10px] px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none',
      isActive
        ? 'bg-surface-elevated text-text-primary'
        : 'text-text-secondary hover:text-text-primary',
    );

  const toggleLocale = () => {
    const next = i18n.language === 'hi' ? 'en' : 'hi';
    void i18n.changeLanguage(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label={t('nav.menu')}>
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </DrawerTrigger>
            <DrawerContent side="left" closeLabel={t('common.close')}>
              <DrawerHeader>
                <DrawerTitle>{t('brand.name')}</DrawerTitle>
                <DrawerDescription>{t('brand.tagline')}</DrawerDescription>
              </DrawerHeader>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
                <NavLink to="/" className={navLinkClass}>
                  {t('nav.home')}
                </NavLink>
                <NavLink to="/features" className={navLinkClass}>
                  {t('nav.features')}
                </NavLink>
                <NavLink to="/how-it-works" className={navLinkClass}>
                  {t('nav.howItWorks')}
                </NavLink>
                <div className="my-2 border-t border-border" />
                {isAuthenticated ? (
                  <Link to="/student" className={cn(buttonVariants(), 'w-full')}>
                    {t('nav.dashboard')}
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
                    >
                      {t('nav.login')}
                    </Link>
                    <Link to="/register" className={cn(buttonVariants(), 'w-full')}>
                      {t('nav.register')}
                    </Link>
                  </>
                )}
              </nav>
            </DrawerContent>
          </Drawer>

          <Link to="/" className="flex items-center gap-2.5 text-text-primary">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-primary/40 bg-primary/15 text-primary">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight">{t('brand.name')}</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            <NavLink to="/" className={navLinkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/features" className={navLinkClass}>
              {t('nav.features')}
            </NavLink>
            <NavLink to="/how-it-works" className={navLinkClass}>
              {t('nav.howItWorks')}
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={toggleLocale}>
            <span className="sr-only">{t('common.language')}: </span>
            {i18n.language === 'hi' ? 'EN' : 'हिन्दी'}
          </Button>
          {isAuthenticated ? (
            <Link
              to="/student"
              className={cn(buttonVariants({ size: 'sm' }), 'hidden sm:inline-flex')}
            >
              {t('nav.dashboard')}
            </Link>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                {t('nav.login')}
              </Link>
              <Link to="/register" className={buttonVariants({ size: 'sm' })}>
                {t('nav.register')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
