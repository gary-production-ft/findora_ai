import * as React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { useTranslation } from 'react-i18next';
import { PublicLayout } from '@/app/layouts/PublicLayout';
import { StudentLayout } from '@/app/layouts/StudentLayout';
import { PlaceholderFeaturePage } from '@/components/layout/PlaceholderFeaturePage';
import { LoginPage, ProtectedRoute, RegisterPage } from '@/features/auth';

const LandingPage = React.lazy(() =>
  import('@/features/public-site').then((m) => ({ default: m.LandingPage })),
);
const FeaturesPage = React.lazy(() =>
  import('@/features/public-site').then((m) => ({ default: m.FeaturesPage })),
);
const HowItWorksPage = React.lazy(() =>
  import('@/features/public-site').then((m) => ({ default: m.HowItWorksPage })),
);
const StudentOverviewPage = React.lazy(() =>
  import('@/features/dashboard').then((m) => ({ default: m.StudentOverviewPage })),
);
const ItemsListPage = React.lazy(() =>
  import('@/features/items').then((m) => ({ default: m.ItemsListPage })),
);
const ItemDetailPage = React.lazy(() =>
  import('@/features/items').then((m) => ({ default: m.ItemDetailPage })),
);
const ReportWizardPage = React.lazy(() =>
  import('@/features/reporting').then((m) => ({ default: m.ReportWizardPage })),
);
const MyReportsPage = React.lazy(() =>
  import('@/features/reporting').then((m) => ({ default: m.MyReportsPage })),
);
const AiProcessingStep = React.lazy(() =>
  import('@/features/matches').then((m) => ({ default: m.AiProcessingStep })),
);
const MatchesListPage = React.lazy(() =>
  import('@/features/matches').then((m) => ({ default: m.MatchesListPage })),
);
const MatchDetailPage = React.lazy(() =>
  import('@/features/matches').then((m) => ({ default: m.MatchDetailPage })),
);
const SmartSearchPage = React.lazy(() =>
  import('@/features/search').then((m) => ({ default: m.SmartSearchPage })),
);
const ClaimsListPage = React.lazy(() =>
  import('@/features/claims').then((m) => ({ default: m.ClaimsListPage })),
);
const RecoveryHistoryPage = React.lazy(() =>
  import('@/features/claims').then((m) => ({ default: m.RecoveryHistoryPage })),
);
const HandoverPage = React.lazy(() =>
  import('@/features/handover').then((m) => ({ default: m.HandoverPage })),
);

const DevComponentsPage = import.meta.env.DEV
  ? React.lazy(() =>
      import('@/features/dev-preview').then((module) => ({
        default: module.ComponentsPreviewPage,
      })),
    )
  : null;

function RouteFallback() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-bg text-sm text-text-secondary">
      {t('common.loading')}
    </div>
  );
}

function withSuspense(node: React.ReactNode) {
  return <React.Suspense fallback={<RouteFallback />}>{node}</React.Suspense>;
}

function Phase2Placeholder({ labelKey }: { labelKey: string }) {
  const { t } = useTranslation();
  return <PlaceholderFeaturePage title={t(labelKey)} />;
}

function ReportWizardWithAi({ type }: { type: 'lost' | 'found' }) {
  const { t } = useTranslation();
  return (
    <ReportWizardPage
      type={type}
      extraPostSubmitSteps={[{ id: 'ai-processing', label: t('reporting.stepAi') }]}
      renderPostSubmitStep={(item) => (
        <React.Suspense fallback={<RouteFallback />}>
          <AiProcessingStep reportId={item.id} referenceCode={item.referenceCode} />
        </React.Suspense>
      )}
    />
  );
}

const routes = [
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: withSuspense(<LandingPage />) },
      { path: '/features', element: withSuspense(<FeaturesPage />) },
      { path: '/how-it-works', element: withSuspense(<HowItWorksPage />) },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    path: '/student',
    element: (
      <ProtectedRoute allowedRoles={['student', 'moderator', 'admin']}>
        <StudentLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: withSuspense(<StudentOverviewPage />) },
      { path: 'report/lost', element: withSuspense(<ReportWizardWithAi type="lost" />) },
      { path: 'report/found', element: withSuspense(<ReportWizardWithAi type="found" />) },
      { path: 'items', element: withSuspense(<ItemsListPage />) },
      { path: 'items/:itemId', element: withSuspense(<ItemDetailPage />) },
      { path: 'reports', element: withSuspense(<MyReportsPage />) },
      { path: 'search', element: withSuspense(<SmartSearchPage />) },
      { path: 'matches', element: withSuspense(<MatchesListPage />) },
      { path: 'matches/:matchId', element: withSuspense(<MatchDetailPage />) },
      { path: 'claims', element: withSuspense(<ClaimsListPage />) },
      { path: 'handover/:handoverId', element: withSuspense(<HandoverPage />) },
      { path: 'notifications', element: <Phase2Placeholder labelKey="shell.notifications" /> },
      { path: 'recovery-history', element: withSuspense(<RecoveryHistoryPage />) },
      { path: 'assistant', element: <Phase2Placeholder labelKey="shell.aiAssistant" /> },
      { path: 'settings', element: <Phase2Placeholder labelKey="shell.settings" /> },
    ],
  },
  ...(DevComponentsPage
    ? [
        {
          path: '/dev/components',
          element: withSuspense(<DevComponentsPage />),
        },
      ]
    : []),
];

const router = createBrowserRouter(routes);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
