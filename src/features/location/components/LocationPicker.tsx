import * as React from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  MapPin,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Badge, Button, Input, SelectField, Skeleton } from '@/components/ui';
import { appConfig } from '@/lib/config';
import type { Campus, OutdoorPin } from '@/lib/schemas/taxonomy';
import { ApiError } from '@/lib/api-client';

const LazyOutdoorMapCanvas = React.lazy(() =>
  import('./OutdoorMapCanvas').then((m) => ({ default: m.OutdoorMapCanvas })),
);

const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const DEFAULT_PIN_LAT = 18.5204;
const DEFAULT_PIN_LNG = 73.8567;
const NUDGE_STEP = 0.0002;

export interface LocationPickerProps {
  campuses: readonly Campus[];
  campusId: string;
  buildingId: string;
  floorId: string;
  roomId: string;
  outdoorPin?: OutdoorPin;
  locationPhotoUrl?: string;
  isFoundReport?: boolean;
  mapsApiKey?: string;
  errors?: {
    campusId?: string;
    buildingId?: string;
    floorId?: string;
    roomId?: string;
  };
  onHierarchyChange: (next: {
    campusId: string;
    buildingId: string;
    floorId: string;
    roomId: string;
  }) => void;
  onOutdoorPinChange: (pin: OutdoorPin | undefined) => void;
  onLocationPhotoChange: (url: string | undefined) => void;
  uploadPhoto: (file: File) => Promise<{ url: string }>;
}

export function LocationPicker({
  campuses,
  campusId,
  buildingId,
  floorId,
  roomId,
  outdoorPin,
  locationPhotoUrl,
  isFoundReport = false,
  mapsApiKey = appConfig.googleMapsApiKey,
  errors,
  onHierarchyChange,
  onOutdoorPinChange,
  onLocationPhotoChange,
  uploadPhoto,
}: LocationPickerProps) {
  const { t } = useTranslation();

  const [gpsStatus, setGpsStatus] = React.useState<'idle' | 'locating' | 'error'>('idle');
  const [gpsError, setGpsError] = React.useState<string | null>(null);
  const [mapLoadFailed, setMapLoadFailed] = React.useState(false);

  const [photoFile, setPhotoFile] = React.useState<File | null>(null);
  const [photoStatus, setPhotoStatus] = React.useState<'idle' | 'uploading' | 'done' | 'error'>(
    locationPhotoUrl ? 'done' : 'idle',
  );
  const [photoProgress, setPhotoProgress] = React.useState(locationPhotoUrl ? 100 : 0);
  const [photoError, setPhotoError] = React.useState<string | null>(null);

  const selectedCampus = campuses.find((c) => c.id === campusId);
  const buildings = selectedCampus?.buildings ?? [];
  const selectedBuilding = buildings.find((b) => b.id === buildingId);
  const floors = selectedBuilding?.floors ?? [];
  const selectedFloor = floors.find((f) => f.id === floorId);
  const rooms = selectedFloor?.rooms ?? [];

  const handleUseCurrentLocation = () => {
    setGpsError(null);
    const geolocation =
      typeof navigator !== 'undefined' && 'geolocation' in navigator
        ? (navigator.geolocation as Geolocation | undefined)
        : undefined;
    if (!geolocation) {
      setGpsStatus('error');
      setGpsError(t('location.gpsUnsupported'));
      return;
    }

    setGpsStatus('locating');
    // Request GPS strictly on explicit button press; never use watchPosition
    geolocation.getCurrentPosition(
      (position) => {
        setGpsStatus('idle');
        onOutdoorPinChange({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
          accuracyMeters: Math.round(position.coords.accuracy),
          source: 'gps',
        });
      },
      (geoError) => {
        setGpsStatus('error');
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setGpsError(t('location.gpsDenied'));
        } else {
          setGpsError(t('location.gpsUnavailable'));
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    );
  };

  const nudgePin = (dLat: number, dLng: number) => {
    const baseLat = outdoorPin?.lat ?? DEFAULT_PIN_LAT;
    const baseLng = outdoorPin?.lng ?? DEFAULT_PIN_LNG;
    onOutdoorPinChange({
      lat: Number((baseLat + dLat).toFixed(6)),
      lng: Number((baseLng + dLng).toFixed(6)),
      source: 'text_entry',
    });
  };

  const startPhotoUpload = async (file: File) => {
    setPhotoFile(file);
    setPhotoError(null);
    setPhotoStatus('uploading');
    setPhotoProgress(45);
    try {
      const uploaded = await uploadPhoto(file);
      setPhotoStatus('done');
      setPhotoProgress(100);
      onLocationPhotoChange(uploaded.url);
    } catch (error) {
      setPhotoStatus('error');
      setPhotoProgress(0);
      setPhotoError(
        error instanceof ApiError ? error.message : 'Location photo upload failed. Please retry.',
      );
    }
  };

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])
    ) {
      setPhotoError(`Unsupported file type (${file.name}). Use JPEG, PNG, or WebP.`);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setPhotoError(`File too large (${file.name}). Maximum allowed size is 5 MB.`);
      return;
    }
    event.target.value = '';
    void startPhotoUpload(file);
  };

  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  const hasMapsKey = mapsApiKey.length > 0;

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-border bg-surface-muted/70 px-3.5 py-2.5 text-xs text-text-secondary">
        {t('location.hierarchyNote')}
      </div>

      {/* Authoritative DB Hierarchy: changing parent clears children */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label={t('reporting.campusLabel')}
          placeholder={t('location.selectCampus')}
          value={campusId}
          onValueChange={(val) => {
            onHierarchyChange({
              campusId: val,
              buildingId: '',
              floorId: '',
              roomId: '',
            });
          }}
          options={campuses.map((c) => ({ value: c.id, label: c.name }))}
          error={errors?.campusId}
          required
        />

        <SelectField
          label={t('reporting.buildingLabel')}
          placeholder={t('location.selectBuilding')}
          value={buildingId}
          disabled={!campusId || buildings.length === 0}
          onValueChange={(val) => {
            onHierarchyChange({
              campusId,
              buildingId: val,
              floorId: '',
              roomId: '',
            });
          }}
          options={buildings.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }))}
          error={errors?.buildingId}
          required
        />

        <SelectField
          label={t('reporting.floorLabel')}
          placeholder={t('location.selectFloor')}
          value={floorId}
          disabled={!buildingId || floors.length === 0}
          onValueChange={(val) => {
            onHierarchyChange({
              campusId,
              buildingId,
              floorId: val,
              roomId: '',
            });
          }}
          options={floors.map((f) => ({ value: f.id, label: f.name }))}
          error={errors?.floorId}
          required
        />

        <SelectField
          label={t('reporting.roomLabel')}
          placeholder={t('location.selectRoom')}
          value={roomId}
          disabled={!floorId || rooms.length === 0}
          onValueChange={(val) => {
            onHierarchyChange({
              campusId,
              buildingId,
              floorId,
              roomId: val,
            });
          }}
          options={rooms.map((r) => ({ value: r.id, label: r.name }))}
          error={errors?.roomId}
          required
        />
      </div>

      {/* Outdoor Map Context + Keyboard/Text Alternatives */}
      <div className="space-y-4 rounded-[14px] border border-border-strong bg-surface-muted/50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              {t('location.outdoorContextTitle')}
            </h3>
            <p className="text-xs text-text-secondary">{t('location.outdoorContextSubtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={gpsStatus === 'locating'}
              onClick={handleUseCurrentLocation}
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              {gpsStatus === 'locating' ? t('location.locating') : t('location.useCurrentLocation')}
            </Button>
            {outdoorPin ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onOutdoorPinChange(undefined);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('location.clearPin')}
              </Button>
            ) : null}
          </div>
        </div>

        {gpsError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[10px] border border-warning/40 bg-warning-surface/60 px-3 py-2 text-xs text-warning"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{gpsError}</span>
          </div>
        ) : null}

        {outdoorPin?.accuracyMeters !== undefined && outdoorPin.accuracyMeters > 100 ? (
          <div
            role="status"
            className="flex items-start gap-2 rounded-[10px] border border-warning/40 bg-warning-surface/60 px-3 py-2 text-xs text-warning"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('location.lowAccuracyWarning', { meters: outdoorPin.accuracyMeters })}</span>
          </div>
        ) : null}

        {isOffline ? (
          <div className="rounded-[10px] border border-warning/35 bg-warning-surface/40 px-3 py-2 text-xs text-text-secondary">
            {t('location.mapsOffline')}
          </div>
        ) : !hasMapsKey ? (
          <div className="rounded-[10px] border border-border bg-surface/80 px-3 py-2 text-xs text-text-secondary">
            {t('location.mapsNoKey')}
          </div>
        ) : mapLoadFailed ? (
          <div
            role="status"
            className="rounded-[10px] border border-warning/40 bg-warning-surface/50 px-3 py-2 text-xs text-warning"
          >
            {t('location.mapsLoadError')}
          </div>
        ) : (
          <React.Suspense fallback={<Skeleton className="h-64 w-full rounded-[12px]" />}>
            <LazyOutdoorMapCanvas
              apiKey={mapsApiKey}
              pin={outdoorPin}
              onPinChange={onOutdoorPinChange}
              onMapError={() => {
                setMapLoadFailed(true);
              }}
            />
          </React.Suspense>
        )}

        {/* Keyboard & text coordinate alternative */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label={t('location.latitudeLabel')}
            type="number"
            step="0.0001"
            placeholder={String(DEFAULT_PIN_LAT)}
            value={outdoorPin ? String(outdoorPin.lat) : ''}
            onChange={(e) => {
              const raw = e.target.value;
              if (!raw) {
                onOutdoorPinChange(undefined);
                return;
              }
              const lat = Number(raw);
              if (Number.isFinite(lat)) {
                onOutdoorPinChange({
                  lat,
                  lng: outdoorPin?.lng ?? DEFAULT_PIN_LNG,
                  source: 'text_entry',
                });
              }
            }}
          />
          <Input
            label={t('location.longitudeLabel')}
            type="number"
            step="0.0001"
            placeholder={String(DEFAULT_PIN_LNG)}
            value={outdoorPin ? String(outdoorPin.lng) : ''}
            onChange={(e) => {
              const raw = e.target.value;
              if (!raw) {
                onOutdoorPinChange(undefined);
                return;
              }
              const lng = Number(raw);
              if (Number.isFinite(lng)) {
                onOutdoorPinChange({
                  lat: outdoorPin?.lat ?? DEFAULT_PIN_LAT,
                  lng,
                  source: 'text_entry',
                });
              }
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Pin keyboard nudge controls"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={t('location.nudgeNorth')}
              onClick={() => {
                nudgePin(NUDGE_STEP, 0);
              }}
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={t('location.nudgeSouth')}
              onClick={() => {
                nudgePin(-NUDGE_STEP, 0);
              }}
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={t('location.nudgeWest')}
              onClick={() => {
                nudgePin(0, -NUDGE_STEP);
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={t('location.nudgeEast')}
              onClick={() => {
                nudgePin(0, NUDGE_STEP);
              }}
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>

          {outdoorPin ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="info" icon={<MapPin className="h-3 w-3" />}>
                {outdoorPin.lat.toFixed(5)}, {outdoorPin.lng.toFixed(5)}
              </Badge>
              {outdoorPin.accuracyMeters !== undefined ? (
                <Badge variant="default">
                  {t('location.accuracyLabel', { meters: outdoorPin.accuracyMeters })}
                </Badge>
              ) : null}
              <Badge variant="default">{outdoorPin.source}</Badge>
            </div>
          ) : null}
        </div>
      </div>

      {/* Found-location photo with MIME/size validation, progress & retry */}
      <div className="space-y-3">
        <label
          htmlFor="location-photo-upload"
          className="block text-sm font-medium text-text-primary"
        >
          {isFoundReport
            ? t('location.locationPhotoLabel')
            : t('location.locationPhotoContextLabel')}
        </label>
        <label
          htmlFor="location-photo-upload"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-border-strong bg-surface-muted/60 px-4 py-5 text-center hover:border-primary/70"
        >
          <UploadCloud className="h-5 w-5 text-primary" aria-hidden="true" />
          <span className="text-xs text-text-secondary">JPEG, PNG, or WebP (max 5 MB)</span>
          <input
            id="location-photo-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoSelect}
            className="sr-only"
          />
        </label>

        {photoError ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {photoError}
          </p>
        ) : null}

        {photoStatus !== 'idle' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-border bg-surface-muted px-3 py-2 text-xs">
            <span className="truncate text-text-primary">
              {photoFile?.name ?? 'Location photo'}
            </span>
            {photoStatus === 'uploading' ? (
              <span className="font-mono text-primary">Uploading {photoProgress}%</span>
            ) : photoStatus === 'done' ? (
              <div className="flex items-center gap-2">
                <Badge variant="success">Uploaded</Badge>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    onLocationPhotoChange(undefined);
                    setPhotoFile(null);
                    setPhotoStatus('idle');
                    setPhotoProgress(0);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  if (photoFile) {
                    void startPhotoUpload(photoFile);
                  }
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {t('reporting.uploadRetry')}
              </Button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
