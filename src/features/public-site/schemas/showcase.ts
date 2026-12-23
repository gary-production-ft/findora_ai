import { z } from 'zod';

export const RadarMarkerSchema = z.object({
  id: z.string(),
  label: z.string(),
  zone: z.string(),
  kind: z.enum(['lost', 'found', 'matched']),
  xPercent: z.number().min(5).max(95),
  yPercent: z.number().min(5).max(95),
});

export const PublicShowcaseResponseSchema = z.object({
  isDemo: z.boolean(),
  metrics: z.object({
    activeZones: z.number().int().positive(),
    medianMatchMinutes: z.number().int().positive(),
    verifiedHandoverRatePercent: z.number().min(0).max(100),
    supportedLanguages: z.number().int().positive(),
  }),
  radarMarkers: z.array(RadarMarkerSchema),
});

export type RadarMarker = z.infer<typeof RadarMarkerSchema>;
export type PublicShowcaseResponse = z.infer<typeof PublicShowcaseResponseSchema>;
