import 'server-only';
import { z } from 'zod';
import type { RouteInput } from '@/lib/route-types';

const safeUrlOrPath = z
  .string()
  .max(2048)
  .refine((val) => {
    const trimmed = val.trim();
    if (trimmed === '') return true;
    return trimmed.startsWith('https://') || trimmed.startsWith('/');
  }, 'URL must start with https:// or /');

export const routeInputSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(200),
    slug: z
      .string()
      .trim()
      .max(200)
      .regex(/^[a-z0-9/-]*$/i, 'Slug may only contain letters, numbers, hyphens, and slashes')
      .optional(),
    status: z.enum(['draft', 'published']).optional(),
    order: z.number().finite().nullable().optional(),
    excerpt: z.string().max(1000).optional(),
    featuredImage: safeUrlOrPath.optional(),
    featuredImageDark: safeUrlOrPath.optional(),
    featuredImageAlt: z.string().max(300).optional(),
    body: z.string().max(200_000).optional(),
    extraFields: z
      .record(z.string().max(100), z.unknown())
      .refine((obj) => Object.keys(obj).length <= 50, 'At most 50 custom fields are allowed')
      .refine((obj) => JSON.stringify(obj).length <= 32_768, 'Custom fields payload exceeds 32 KB')
      .optional(),
  })
  .strict();

export function parseRouteInput(raw: unknown): RouteInput {
  return routeInputSchema.parse(raw) as RouteInput;
}
