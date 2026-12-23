import { z } from 'zod';
import { ItemCategorySchema, OutdoorPinSchema } from '@/lib/schemas/taxonomy';

export const ItemTypeSchema = z.enum(['lost', 'found']);
export const ItemStatusSchema = z.enum(['open', 'matched', 'claimed', 'recovered', 'withdrawn']);

export const PublicItemSchema = z.object({
  id: z.string(),
  referenceCode: z.string(),
  type: ItemTypeSchema,
  title: z.string(),
  description: z.string(),
  category: ItemCategorySchema,
  status: ItemStatusSchema,
  campusId: z.string(),
  campusName: z.string(),
  buildingId: z.string(),
  buildingName: z.string(),
  floorId: z.string().optional(),
  floorName: z.string().optional(),
  roomId: z.string().optional(),
  roomName: z.string().optional(),
  observedAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  photoUrls: z.array(z.string()),
  locationPhotoUrl: z.string().optional(),
  canViewPreciseLocation: z.boolean(),
  outdoorPin: OutdoorPinSchema.optional(),
  hasPrivateVerificationNote: z.boolean(),
  isOwner: z.boolean(),
  isDemo: z.boolean(),
});

export const ItemsListResponseSchema = z.object({
  items: z.array(PublicItemSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});

export const ItemDetailResponseSchema = z.object({
  item: PublicItemSchema,
});

export type ItemType = z.infer<typeof ItemTypeSchema>;
export type ItemStatus = z.infer<typeof ItemStatusSchema>;
export type PublicItem = z.infer<typeof PublicItemSchema>;
export type ItemsListResponse = z.infer<typeof ItemsListResponseSchema>;
export type ItemDetailResponse = z.infer<typeof ItemDetailResponseSchema>;
