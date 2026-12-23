import { z } from 'zod';

export const RoomSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const FloorSchema = z.object({
  id: z.string(),
  name: z.string(),
  rooms: z.array(RoomSchema),
});

export const BuildingSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  floors: z.array(FloorSchema),
});

export const CampusSchema = z.object({
  id: z.string(),
  name: z.string(),
  buildings: z.array(BuildingSchema),
});

export const ItemCategorySchema = z.enum([
  'electronics',
  'accessories',
  'books',
  'keys',
  'bags',
  'other',
]);

export const TaxonomyLocationsResponseSchema = z.object({
  campuses: z.array(CampusSchema),
  categories: z.array(
    z.object({
      id: ItemCategorySchema,
      labelKey: z.string(),
    }),
  ),
});

export const OutdoorPinSourceSchema = z.enum(['gps', 'manual_pin', 'text_entry']);

export const OutdoorPinSchema = z.object({
  lat: z
    .number()
    .min(-90, { error: 'validation.latRange' })
    .max(90, { error: 'validation.latRange' }),
  lng: z
    .number()
    .min(-180, { error: 'validation.lngRange' })
    .max(180, { error: 'validation.lngRange' }),
  accuracyMeters: z.number().nonnegative().optional(),
  source: OutdoorPinSourceSchema,
});

export type Campus = z.infer<typeof CampusSchema>;
export type Building = z.infer<typeof BuildingSchema>;
export type Floor = z.infer<typeof FloorSchema>;
export type Room = z.infer<typeof RoomSchema>;
export type ItemCategory = z.infer<typeof ItemCategorySchema>;
export type TaxonomyLocationsResponse = z.infer<typeof TaxonomyLocationsResponseSchema>;
export type OutdoorPinSource = z.infer<typeof OutdoorPinSourceSchema>;
export type OutdoorPin = z.infer<typeof OutdoorPinSchema>;
