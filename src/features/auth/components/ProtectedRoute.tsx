import type * as React from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Skeleton, buttonVariants } from '@/components/ui';
import { OfflineState, PermissionDeniedState } from '@/components/feedback';
import { isOfflineError } from '@/lib/api-client';
import { useSession } from '../hooks/use-session';
import type { UserRole } from '../schemas/auth';

export interface ProtectedRouteProps {
  allowedRoles?: readonly UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const location = useLocation();
  const { user, isLoading, isSessionExpired, error, refetch } = useSession();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6" aria-busy="true">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (error && isOfflineError(error)) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <OfflineState onRetry={() => void refetch()} />
      </div>
    );
  }

  if (!user || isSessionExpired) {
    const returnTo = encodeURIComponent(`${location.pathname}${location.search}`);
    const reason = isSessionExpired ? '&reason=expired' : '';
    return <Navigate to={`/login?next=${returnTo}${reason}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <PermissionDeniedState
          action={
            <Link to="/student" className={buttonVariants({ variant: 'secondary' })}>
              Return to portal
            </Link>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}
