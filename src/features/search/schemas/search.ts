import { z } from 'zod';
import { PublicItemSchema } from '@/features/items';

export const SmartSearchResponseSchema = z.object({
  items: z.array(PublicItemSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  appliedInterpretation: z.string().optional(),
});

export const SearchSuggestionsResponseSchema = z.object({
  suggestions: z.array(z.string()),
});

export type SmartSearchResponse = z.infer<typeof SmartSearchResponseSchema>;
export type SearchSuggestionsResponse = z.infer<typeof SearchSuggestionsResponseSchema>;
