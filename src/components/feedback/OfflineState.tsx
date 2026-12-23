import { RefreshCw, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export interface OfflineStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function OfflineState({ title, description, onRetry, className }: OfflineStateProps) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center rounded-[16px] border border-warning/35 bg-warning-surface/50 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-warning/40 bg-warning-surface text-warning">
        <WifiOff className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-text-primary">
        {title ?? t('states.offlineTitle')}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-text-secondary">
        {description ?? t('states.offlineDescription')}
      </p>
      {onRetry ? (
        <div className="mt-5">
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t('common.retry')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
