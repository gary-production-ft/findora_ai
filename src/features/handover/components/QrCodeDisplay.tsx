import * as React from 'react';
import QRCode from 'qrcode';
import { Skeleton } from '@/components/ui';

export function QrCodeDisplay({ value, alt }: { value: string; alt: string }) {
  const [dataUrl, setDataUrl] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    void QRCode.toDataURL(value, {
      width: 240,
      margin: 2,
      color: {
        dark: '#101421',
        light: '#f8fafc',
      },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [value]);

  if (failed) {
    return (
      <p className="rounded-[12px] border border-warning/40 bg-warning-surface/50 p-3 text-xs text-warning">
        QR preview unavailable. Share the manual verification code below.
      </p>
    );
  }

  if (!dataUrl) {
    return <Skeleton className="h-56 w-56 rounded-[14px]" />;
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      className="h-56 w-56 rounded-[14px] border border-border-strong bg-text-primary p-2"
    />
  );
}
