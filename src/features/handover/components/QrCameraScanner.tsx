import * as React from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';

export interface QrCameraScannerProps {
  onScan: (decodedText: string) => void;
  disabled?: boolean;
}

export function QrCameraScanner({ onScan, disabled = false }: QrCameraScannerProps) {
  const { t } = useTranslation();
  const scannerId = React.useId().replace(/:/g, '');
  const instanceRef = React.useRef<Html5Qrcode | null>(null);
  const onScanRef = React.useRef(onScan);
  const [status, setStatus] = React.useState<'idle' | 'starting' | 'scanning' | 'denied'>('idle');
  const [errorText, setErrorText] = React.useState<string | null>(null);

  React.useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const stopScanner = React.useCallback(async () => {
    const inst = instanceRef.current;
    instanceRef.current = null;
    if (inst) {
      try {
        if (inst.isScanning) {
          await inst.stop();
        }
        inst.clear();
      } catch {
        // Ignore teardown errors
      }
    }
  }, []);

  React.useEffect(() => {
    return () => {
      void stopScanner();
    };
  }, [stopScanner]);

  const startScanner = async () => {
    setErrorText(null);
    setStatus('starting');
    try {
      const scanner = new Html5Qrcode(scannerId);
      instanceRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          void stopScanner().then(() => {
            setStatus('idle');
            onScanRef.current(decodedText);
          });
        },
        () => undefined,
      );
      setStatus('scanning');
    } catch {
      await stopScanner();
      setStatus('denied');
      setErrorText(t('handover.cameraDenied'));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {status !== 'scanning' ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            loading={status === 'starting'}
            onClick={() => void startScanner()}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            {t('handover.startCamera')}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void stopScanner().then(() => {
                setStatus('idle');
              });
            }}
          >
            <CameraOff className="h-4 w-4" aria-hidden="true" />
            {t('handover.stopCamera')}
          </Button>
        )}
      </div>

      <div
        id={scannerId}
        className={
          status === 'scanning'
            ? 'min-h-56 w-full overflow-hidden rounded-[12px] border border-border-strong bg-surface-muted'
            : 'hidden'
        }
      />

      {errorText ? (
        <p
          role="alert"
          className="rounded-[10px] border border-warning/40 bg-warning-surface/60 px-3 py-2 text-xs text-warning"
        >
          {errorText}
        </p>
      ) : null}
    </div>
  );
}
