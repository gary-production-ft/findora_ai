/// <reference types="google.maps" />
import * as React from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import type { OutdoorPin } from '@/lib/schemas/taxonomy';

export interface OutdoorMapCanvasProps {
  apiKey: string;
  pin?: OutdoorPin;
  onPinChange: (pin: OutdoorPin) => void;
  onMapError: () => void;
}

const DEFAULT_CENTER = { lat: 18.5204, lng: 73.8567 };

function extractLatLng(
  pos:
    | google.maps.LatLng
    | google.maps.LatLngLiteral
    | google.maps.LatLngAltitude
    | google.maps.LatLngAltitudeLiteral
    | null
    | undefined,
): { lat: number; lng: number } | null {
  if (!pos) return null;
  const raw = pos as { lat: unknown; lng: unknown };
  const lat = typeof raw.lat === 'number' ? raw.lat : (pos as google.maps.LatLng).lat();
  const lng = typeof raw.lng === 'number' ? raw.lng : (pos as google.maps.LatLng).lng();
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

export function OutdoorMapCanvas({ apiKey, pin, onPinChange, onMapError }: OutdoorMapCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<google.maps.Map | null>(null);
  const markerRef = React.useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const onPinChangeRef = React.useRef(onPinChange);
  const onMapErrorRef = React.useRef(onMapError);

  React.useEffect(() => {
    onPinChangeRef.current = onPinChange;
    onMapErrorRef.current = onMapError;
  }, [onMapError, onPinChange]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || !apiKey) {
      return;
    }

    let cancelled = false;
    const initialCenter = pin ? { lat: pin.lat, lng: pin.lng } : DEFAULT_CENTER;

    setOptions({ key: apiKey, v: 'weekly' });

    void Promise.all([importLibrary('maps'), importLibrary('marker')])
      .then(([mapsLib, markerLib]) => {
        if (cancelled) return;
        const map = new mapsLib.Map(container, {
          center: initialCenter,
          zoom: 17,
          mapId: 'FINDORA_CAMPUS_MAP',
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });

        const marker = new markerLib.AdvancedMarkerElement({
          map,
          position: initialCenter,
          gmpDraggable: true,
          title: 'Campus context pin',
        });

        marker.addEventListener('dragend', () => {
          const coords = extractLatLng(marker.position);
          if (coords) {
            onPinChangeRef.current({
              ...coords,
              source: 'manual_pin',
            });
          }
        });

        map.addListener('click', (event: google.maps.MapMouseEvent) => {
          if (!event.latLng) return;
          const next = {
            lat: Number(event.latLng.lat().toFixed(6)),
            lng: Number(event.latLng.lng().toFixed(6)),
          };
          marker.position = next;
          onPinChangeRef.current({
            ...next,
            source: 'manual_pin',
          });
        });

        mapRef.current = map;
        markerRef.current = marker;
      })
      .catch(() => {
        if (!cancelled) {
          onMapErrorRef.current();
        }
      });

    return () => {
      cancelled = true;
      if (markerRef.current) {
        markerRef.current.map = null;
      }
      markerRef.current = null;
      mapRef.current = null;
    };
    // Only initialize Google Maps once per apiKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  React.useEffect(() => {
    if (!pin || !mapRef.current || !markerRef.current) {
      return;
    }
    const nextPos = { lat: pin.lat, lng: pin.lng };
    markerRef.current.position = nextPos;
    mapRef.current.panTo(nextPos);
  }, [pin]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive outdoor campus map"
      className="h-64 w-full rounded-[12px] border border-border-strong bg-surface-muted"
    />
  );
}
