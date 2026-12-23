import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';
import type { RadarMarker } from '../schemas/showcase';

export interface CampusRadarFallbackProps {
  markers: readonly RadarMarker[];
  reasonLabel?: string;
}

export function CampusRadarFallback({ markers, reasonLabel }: CampusRadarFallbackProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-[18px] border border-border-strong bg-surface/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-label-mono text-xs text-primary">{t('public.radarHeading')}</p>
        <Badge variant="default">{reasonLabel ?? t('public.radarStaticNote')}</Badge>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {markers.map((marker) => (
          <div
            key={marker.id}
            className="flex items-start gap-2.5 rounded-[12px] border border-border bg-surface-muted/80 p-3"
          >
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">{marker.label}</p>
              <p className="text-xs text-text-muted">
                {marker.zone} · {marker.kind.toUpperCase()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
