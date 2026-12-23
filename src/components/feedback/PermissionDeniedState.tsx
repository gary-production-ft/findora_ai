import type * as React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

export interface PermissionDeniedStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PermissionDeniedState({
  title,
  description,
  action,
  className,
}: PermissionDeniedStateProps) {
  const { t } = useTranslation();

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-[16px] border border-border-strong bg-surface/80 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-secondary/40 bg-secondary/15 text-secondary">
        <ShieldAlert className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-text-primary">
        {title ?? t('states.permissionDeniedTitle')}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-text-secondary">
        {description ?? t('states.permissionDeniedDescription')}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
