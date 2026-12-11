import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { revealTiming } from '@amal/shared/reveal';
import { revealPresetIds, revealVersion } from '@amal/shared/reveal-presets';
import { revealFocusBounds as focus } from '@amal/shared/reveal-focus';
import { revealAccentIds, revealStyleDirections } from '@amal/shared/reveal-style';

const revealStyleInput = z.object({ softness:z.number().min(0).max(1).optional(), spread:z.number().min(0).max(1).optional(), direction:z.enum(revealStyleDirections).optional(), accent:z.enum(revealAccentIds).optional() }).strict();
import { fontPairIds } from '@amal/shared/font-pairs';
export const fields = z.object({
  title: z.string().trim().min(1).max(160),
  titleAr: z.string().max(160).default(''),
  alt: z.string().trim().min(1).max(400),
  altAr: z.string().max(400).default(''),
  description: z.string().max(6000).default(''),
  descriptionAr: z.string().max(6000).default(''),
  medium: z.string().max(200).default(''),
  mediumAr: z.string().max(200).default(''),
  sizeOptions:z.array(z.object({dimensions:z.string().trim().min(1).max(100),price:z.string()})).max(20).optional(),
  dimensions: z.string().max(200).default(''),
  price: z.string(),
  currency: z.string().length(3),
  motif: z.enum(['rose', 'leaf', 'music']).default('rose'),
  revealDuration: z.number().min(revealTiming.min).max(revealTiming.max).default(revealTiming.default),
  revealPreset: z.enum(revealPresetIds).nullable().optional(),
  revealVersion: z.literal(revealVersion).optional(),
  revealFocus: z.object({ x:z.number().min(focus.min).max(focus.max), y:z.number().min(focus.min).max(focus.max) }).strict().nullable().optional(),
  revealStyle: revealStyleInput.nullable().optional(),
  imageId: z.string().uuid().nullable().optional(),
  revision: z.number().int().positive().optional(),
});
export const settingsSchema = z.object({
  title: z.string().trim().min(1).max(200),
  titleAr: z.string().max(200),
  statement: z.string().max(3000),
  statementAr: z.string().max(3000),
  email: z.union([z.email(), z.literal('')]).transform((v) => v || null),
  whatsapp: z
    .string()
    .regex(/^\+?[\d\s]{7,20}$|^$/)
    .transform((v) => v.replace(/\s/g, '') || null),
  instagram: z
    .union([z.url().refine((v) => /^https:\/\/(www\.)?instagram\.com\//.test(v)), z.literal('')])
    .transform((v) => v || null),
  // Optional, so a save from an older dashboard keeps her lettering rather than resetting it.
  fontPair: z.enum(fontPairIds as [string, ...string[]]).optional(),
  // The exhibition's reveal edge and flow; paintings without their own inherit it. Optional like fontPair.
  revealStyle: revealStyleInput.nullable().optional(),
  revision: z.number().int().positive(),
});
export function parseGalleryInput<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success)
    throw new BadRequestException(
      result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    );
  return result.data;
}
