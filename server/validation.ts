import { z } from 'zod'

export const profileSchema = z.object({
  display_name: z.string().trim().max(80).nullable().optional(),
  height_cm: z.number().int().min(80).max(250).nullable().optional(),
  weight_kg: z.number().min(20).max(350).nullable().optional(),
  skin_type: z.enum(['dry', 'oily', 'combination', 'sensitive', 'normal', 'not_sure']).nullable().optional(),
  hair_type: z.enum(['straight', 'wavy', 'curly', 'coily', 'fine', 'thick', 'not_sure']).nullable().optional(),
  style_preferences: z.array(z.string().trim().min(1).max(50)).max(15).optional(),
}).strict()

export const wardrobeSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.enum(['Top', 'Bottom', 'Shoes', 'Layer', 'Accessory', 'Ethnicwear']),
  color: z.string().trim().max(40).default(''),
  style: z.string().trim().max(50).default('Casual'),
  occasions: z.array(z.string().trim().max(50)).max(15).default([]),
  image_path: z.string().max(300).nullable().default(null),
  image_data: z.string().max(8_000_000).optional(),
  image_mime: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional(),
}).strict()

export const recommendationRequestSchema = z.object({
  occasion: z.string().trim().min(1).max(60),
  style: z.string().trim().min(1).max(60),
  brief: z.string().trim().max(700).default(''),
  personalization: z.boolean().default(true),
}).strict()
