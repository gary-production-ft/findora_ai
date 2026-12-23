import * as React from 'react';
import { Pause, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, Button } from '@/components/ui';
import { usePrefersReducedMotion } from '@/lib/motion';
import { CampusRadarFallback } from './CampusRadarFallback';
import type { RadarMarker } from '../schemas/showcase';

function isConstrainedDevice(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return lowCores || Boolean(conn?.saveData);
}

export interface CampusRadarProps {
  markers: readonly RadarMarker[];
}

export function CampusRadar({ markers }: CampusRadarProps) {
  const { t } = useTranslation();
  const prefersReduced = usePrefersReducedMotion();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = React.useState(true);
  const [userPaused, setUserPaused] = React.useState(false);
  const [angle, setAngle] = React.useState(35);
  const [selectedId, setSelectedId] = React.useState<string | null>(markers[0]?.id ?? null);

  const constrained = React.useMemo(() => isConstrainedDevice(), []);

  React.useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);

  const shouldAnimate = !prefersReduced && !constrained && isVisible && !userPaused;

  React.useEffect(() => {
    if (!shouldAnimate) {
      return;
    }
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;
      setAngle((prev) => (prev + delta * 0.045) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [shouldAnimate]);

  if (prefersReduced || constrained) {
    return <CampusRadarFallback markers={markers} />;
  }

  const activeMarker = markers.find((m) => m.id === selectedId) ?? markers[0];

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-[18px] border border-border-strong bg-surface/90 p-5 shadow-2xl"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-label-mono text-xs text-primary">{t('public.radarHeading')}</span>
          <Badge variant="default">{t('common.demoBadge')}</Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setUserPaused((p) => !p);
          }}
          aria-label={userPaused ? t('public.radarResume') : t('public.radarPause')}
        >
          {userPaused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="text-xs">{userPaused ? 'Resume' : 'Pause'}</span>
        </Button>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[340px] rounded-full border border-border-strong bg-surface-muted/90">
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="30" fill="none" stroke="rgba(255,255,255,0.08)" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(255,255,255,0.08)" />
          <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.12)" />
          <line x1="100" y1="10" x2="100" y2="190" stroke="rgba(255,255,255,0.06)" />
          <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(255,255,255,0.06)" />
          {/* Trajectory link between matched nodes */}
          <path
            d="M 56 60 Q 95 75 108 84"
            fill="none"
            stroke="#e33adb"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <g transform={`rotate(${String(angle)} 100 100)`}>
            <path d="M 100 100 L 100 12 A 88 88 0 0 1 162 38 Z" fill="rgba(255, 72, 139, 0.16)" />
            <line x1="100" y1="100" x2="100" y2="12" stroke="#ff488b" strokeWidth="1.5" />
          </g>
        </svg>

        {markers.map((marker) => {
          const isSelected = marker.id === activeMarker?.id;
          const colorClass =
            marker.kind === 'matched'
              ? 'border-secondary bg-secondary text-secondary-foreground'
              : marker.kind === 'found'
                ? 'border-success bg-success-surface text-success'
                : 'border-primary bg-primary text-primary-foreground';

          return (
            <button
              key={marker.id}
              type="button"
              onClick={() => {
                setSelectedId(marker.id);
              }}
              style={{
                left: `${String(marker.xPercent)}%`,
                top: `${String(marker.yPercent)}%`,
              }}
              aria-label={`${marker.label} — ${marker.zone}`}
              className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border text-[10px] font-mono font-bold shadow-lg transition-transform ${colorClass} ${isSelected ? 'scale-115 ring-2 ring-text-primary' : ''}`}
            >
              {marker.kind === 'matched' ? 'M' : marker.kind === 'found' ? 'F' : 'L'}
            </button>
          );
        })}
      </div>

      {activeMarker ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-[12px] border border-border bg-surface-muted px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <p className="truncate font-semibold text-text-primary">{activeMarker.label}</p>
            <p className="text-text-muted">{activeMarker.zone}</p>
          </div>
          <Badge
            variant={
              activeMarker.kind === 'matched'
                ? 'secondary'
                : activeMarker.kind === 'found'
                  ? 'success'
                  : 'primary'
            }
          >
            {activeMarker.kind.toUpperCase()}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}
