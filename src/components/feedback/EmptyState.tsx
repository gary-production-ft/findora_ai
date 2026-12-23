import type * as React from 'react';
import { Inbox } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center rounded-[16px] border border-dashed border-border-strong bg-surface/50 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border-strong bg-surface-elevated text-text-secondary">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="text-base font-semibold text-text-primary">
        {title ?? t('states.emptyTitle')}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-text-secondary">
        {description ?? t('states.emptyDescription')}
      </p>
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
