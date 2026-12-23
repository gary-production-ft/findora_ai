import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { useTranslation } from 'react-i18next';
import { ToastCard, ToastViewport, type ToastItem } from '@/components/ui/Toast';
import { ToastContext, type ToastInput } from '@/app/providers/toast-context';

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const notify = React.useCallback((input: ToastInput) => {
    const id = `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev, { id, ...input }]);
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = React.useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right" duration={5000}>
        {children}
        {toasts.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            closeLabel={t('common.close')}
            onOpenChange={(open) => {
              if (!open) {
                dismiss(item.id);
              }
            }}
          />
        ))}
        <ToastViewport />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}
