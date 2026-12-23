import { z } from 'zod';
import { ItemCategorySchema, OutdoorPinSchema } from '@/lib/schemas/taxonomy';
import { ItemTypeSchema, PublicItemSchema } from '@/features/items';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const UploadResponseSchema = z.object({
  assetId: z.string(),
  url: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
});

export const ReportFormSchema = z
  .object({
    type: ItemTypeSchema,
    title: z
      .string()
      .trim()
      .min(4, { error: 'validation.titleMin' })
      .max(100, { error: 'validation.titleMax' }),
    description: z
      .string()
      .trim()
      .min(12, { error: 'validation.descriptionMin' })
      .max(1000, { error: 'validation.descriptionMax' }),
    category: ItemCategorySchema,
    privateDetail: z.string().trim().max(300, { error: 'validation.privateDetailMax' }).optional(),
    campusId: z.string().min(1, { error: 'validation.campusRequired' }),
    buildingId: z.string().min(1, { error: 'validation.buildingRequired' }),
    floorId: z.string().min(1, { error: 'validation.floorRequired' }),
    roomId: z.string().min(1, { error: 'validation.roomRequired' }),
    outdoorPin: OutdoorPinSchema.optional(),
    locationPhotoUrl: z.string().optional(),
    observedAt: z.string().min(1, { error: 'validation.observedAtRequired' }),
    photoUrls: z.array(z.string()).max(3, { error: 'validation.photosMax' }),
  })
  .superRefine((data, ctx) => {
    const parsedTime = Date.parse(data.observedAt);
    if (Number.isNaN(parsedTime)) {
      ctx.addIssue({
        code: 'custom',
        path: ['observedAt'],
        message: 'validation.observedAtInvalid',
      });
      return;
    }
    if (parsedTime > Date.now() + 60_000) {
      ctx.addIssue({
        code: 'custom',
        path: ['observedAt'],
        message: 'validation.observedAtFuture',
      });
    }
    if (data.type === 'found' && (!data.privateDetail || data.privateDetail.trim().length < 6)) {
      ctx.addIssue({
        code: 'custom',
        path: ['privateDetail'],
        message: 'validation.privateDetailMin',
      });
    }
  });

export const UpdateReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, { error: 'validation.titleMin' })
    .max(100, { error: 'validation.titleMax' }),
  description: z
    .string()
    .trim()
    .min(12, { error: 'validation.descriptionMin' })
    .max(1000, { error: 'validation.descriptionMax' }),
  category: ItemCategorySchema,
});

export const ReportMutationResponseSchema = z.object({
  item: PublicItemSchema,
});

export const MyReportsResponseSchema = z.object({
  items: z.array(PublicItemSchema),
});

export type UploadResponse = z.infer<typeof UploadResponseSchema>;
export type ReportFormValues = z.infer<typeof ReportFormSchema>;
export type UpdateReportValues = z.infer<typeof UpdateReportSchema>;
export type ReportMutationResponse = z.infer<typeof ReportMutationResponseSchema>;
export type MyReportsResponse = z.infer<typeof MyReportsResponseSchema>;
