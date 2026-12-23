import type * as React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  Bot,
  CheckSquare,
  Compass,
  FileText,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PackageSearch,
  PlusCircle,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react';
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth';
import { useUiStore } from '@/stores/ui-store';
import { cn } from '@/lib/cn';

interface NavEntry {
  to: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const STUDENT_NAV_ITEMS: readonly NavEntry[] = [
  { to: '/student', labelKey: 'shell.overview', icon: LayoutDashboard, end: true },
  { to: '/student/search', labelKey: 'shell.smartSearch', icon: Search },
  { to: '/student/report/lost', labelKey: 'shell.reportLost', icon: PlusCircle },
  { to: '/student/report/found', labelKey: 'shell.reportFound', icon: PlusCircle },
  { to: '/student/items', labelKey: 'shell.browseItems', icon: PackageSearch },
  { to: '/student/reports', labelKey: 'shell.myReports', icon: FileText },
  { to: '/student/matches', labelKey: 'shell.myMatches', icon: Sparkles },
  { to: '/student/claims', labelKey: 'shell.myClaims', icon: CheckSquare },
  { to: '/student/notifications', labelKey: 'shell.notifications', icon: Bell },
  { to: '/student/recovery-history', labelKey: 'shell.recoveryHistory', icon: History },
  { to: '/student/assistant', labelKey: 'shell.aiAssistant', icon: Bot },
  { to: '/student/settings', labelKey: 'shell.settings', icon: Settings },
];

export function StudentLayout() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useSession();
  const logoutMutation = useLogoutMutation();
  const mobileSidebarOpen = useUiStore((s) => s.mobileSidebarOpen);
  const setMobileSidebarOpen = useUiStore((s) => s.setMobileSidebarOpen);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    void navigate('/login', { replace: true });
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Student sidebar" className="flex flex-1 flex-col gap-1 overflow-y-auto">
      {STUDENT_NAV_ITEMS.map((entry) => {
        const Icon = entry.icon;
        return (
          <NavLink
            key={entry.to}
            to={entry.to}
            end={entry.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-10 items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none',
                isActive
                  ? 'bg-primary/15 text-primary border border-primary/35'
                  : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary border border-transparent',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t(entry.labelKey)}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-bg text-text-primary">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface-muted/80 p-4 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2.5 px-2 text-text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-primary/40 bg-primary/15 text-primary">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-semibold tracking-tight">{t('brand.name')}</span>
        </Link>

        {renderNavLinks()}

        <div className="mt-4 border-t border-border pt-4">
          {user ? (
            <div className="mb-3 px-2">
              <p className="truncate text-sm font-medium text-text-primary">{user.name}</p>
              <p className="truncate font-mono text-[11px] text-text-muted">{user.role}</p>
            </div>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            loading={logoutMutation.isPending}
            onClick={() => void handleLogout()}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('common.signOut')}
          </Button>
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      <Drawer open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <DrawerContent side="left" closeLabel={t('common.close')}>
          <DrawerHeader>
            <DrawerTitle>{t('brand.name')}</DrawerTitle>
            <DrawerDescription>{user?.name ?? t('brand.tagline')}</DrawerDescription>
          </DrawerHeader>
          {renderNavLinks(() => {
            setMobileSidebarOpen(false);
          })}
          <div className="mt-4 border-t border-border pt-3">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              loading={logoutMutation.isPending}
              onClick={() => {
                setMobileSidebarOpen(false);
                void handleLogout();
              }}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t('common.signOut')}
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-bg/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={t('nav.menu')}
              onClick={() => {
                setMobileSidebarOpen(true);
              }}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
            <Badge variant="default" icon={<ListChecks className="h-3 w-3" />}>
              {t('common.demoBadge')}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void i18n.changeLanguage(i18n.language === 'hi' ? 'en' : 'hi')}
            >
              <span className="sr-only">{t('common.language')}: </span>
              {i18n.language === 'hi' ? 'EN' : 'हिन्दी'}
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
