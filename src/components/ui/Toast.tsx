import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

const variantConfig: Record<
  ToastVariant,
  { className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  info: {
    className: 'border-info/40 bg-surface-elevated text-text-primary',
    icon: Info,
  },
  success: {
    className: 'border-success/40 bg-success-surface text-text-primary',
    icon: CheckCircle2,
  },
  warning: {
    className: 'border-warning/40 bg-warning-surface text-text-primary',
    icon: TriangleAlert,
  },
  danger: {
    className: 'border-danger/40 bg-danger-surface text-text-primary',
    icon: AlertCircle,
  },
};

export const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn(
      'fixed bottom-4 right-4 z-[60] flex max-h-screen w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none',
      className,
    )}
    {...props}
  />
));
ToastViewport.displayName = 'ToastViewport';

export function ToastCard({
  item,
  onOpenChange,
  closeLabel = 'Close',
}: {
  item: ToastItem;
  onOpenChange: (open: boolean) => void;
  closeLabel?: string;
}) {
  const variant = item.variant ?? 'info';
  const { className, icon: Icon } = variantConfig[variant];

  return (
    <ToastPrimitive.Root
      open
      onOpenChange={onOpenChange}
      className={cn('flex items-start gap-3 rounded-[14px] border p-4 shadow-2xl', className)}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <ToastPrimitive.Title className="text-sm font-semibold text-text-primary">
          {item.title}
        </ToastPrimitive.Title>
        {item.description ? (
          <ToastPrimitive.Description className="mt-1 text-xs text-text-secondary">
            {item.description}
          </ToastPrimitive.Description>
        ) : null}
      </div>
      <ToastPrimitive.Close
        aria-label={closeLabel}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-secondary hover:bg-surface hover:text-text-primary cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}
