import type * as React from 'react';
import { isOfflineError, isPermissionDeniedError } from '@/lib/api-client';
import { EmptyState, type EmptyStateProps } from '@/components/feedback/EmptyState';
import { ErrorState, type ErrorStateProps } from '@/components/feedback/ErrorState';
import { OfflineState } from '@/components/feedback/OfflineState';
import { PermissionDeniedState } from '@/components/feedback/PermissionDeniedState';
import { Skeleton } from '@/components/ui/Skeleton';

export interface DataStateBoundaryProps {
  isLoading: boolean;
  error?: unknown;
  isEmpty?: boolean;
  onRetry?: () => void;
  loadingFallback?: React.ReactNode;
  emptyProps?: EmptyStateProps;
  errorProps?: Omit<ErrorStateProps, 'onRetry'>;
  children: React.ReactNode;
}

export function DataStateBoundary({
  isLoading,
  error,
  isEmpty = false,
  onRetry,
  loadingFallback,
  emptyProps,
  errorProps,
  children,
}: DataStateBoundaryProps) {
  if (isLoading) {
    return (
      loadingFallback ?? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )
    );
  }

  if (error) {
    if (isOfflineError(error)) {
      return <OfflineState onRetry={onRetry} />;
    }
    if (isPermissionDeniedError(error)) {
      return <PermissionDeniedState />;
    }
    return <ErrorState onRetry={onRetry} {...errorProps} />;
  }

  if (isEmpty) {
    return <EmptyState {...emptyProps} />;
  }

  return <>{children}</>;
}
