import { openai } from '@ai-sdk/openai'
import { generateText, Output } from 'ai'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { requireUser, sendDbError, userRequest } from '../supabase.js'
import { recommendationRequestSchema } from '../validation.js'

export const stylistRouter = Router()
stylistRouter.use(requireUser)
stylistRouter.use(rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: Number(process.env.AI_REQUESTS_PER_HOUR || 20),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => userRequest(req).user.id,
  message: { error: 'You’ve reached the hourly styling limit. Please try again later.' },
}))

const recommendationSchema = z.object({
  title: z.string().max(100),
  explanation: z.string().max(700),
  itemIds: z.array(z.string().uuid()).max(12),
  missingPieces: z.array(z.string().max(80)).max(5),
  accessoryIdeas: z.array(z.string().max(140)).max(5),
  shoppingCategories: z.array(z.enum(['Clothing', 'Footwear', 'Accessories', 'Ethnicwear'])).max(4),
})

stylistRouter.post('/recommendation', async (req, res) => {
  const request = recommendationRequestSchema.safeParse(req.body)
  if (!request.success) return res.status(400).json({ error: 'Tell us about your occasion and style direction.' })
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'AI styling is not configured yet. Add OPENAI_API_KEY to the server environment.' })
  const { user, supabase } = userRequest(req)
  const [{ data: profile, error: profileError }, { data: wardrobe, error: wardrobeError }] = await Promise.all([
    supabase.from('profiles').select('display_name,height_cm,weight_kg,skin_type,hair_type,style_preferences').maybeSingle(),
    supabase.from('wardrobe_items').select('id,name,category,color,style,occasions').order('created_at', { ascending: false }).limit(300),
  ])
  if (profileError) return sendDbError(res, profileError)
  if (wardrobeError) return sendDbError(res, wardrobeError)

  try {
    const { output } = await generateText({
      model: openai(process.env.OPENAI_MODEL || 'gpt-5'),
      output: Output.object({ schema: recommendationSchema }),
      system: 'You are a kind, practical personal stylist for adults in India. Suggest wearable outfits for the stated occasion and honor the user’s brief. Start with the user’s own closet. Select only item IDs in the supplied wardrobe, and use each ID exactly as given. If the wardrobe has gaps, name them plainly. Optional appearance and measurement details are self-reported; never infer body shape, health, skin condition, or hair condition; never shame, diagnose, or recommend changing the person. Use those details only when relevant to fit, comfort, palette, or styling, and keep guidance respectful and optional. Shopping categories are ideas for the verified catalog only. Never invent brands, products, prices, links, or availability. Return concise, specific advice.',
      prompt: JSON.stringify({
        occasion: request.data.occasion,
        style: request.data.style,
        userBrief: request.data.brief,
        selfReportedProfile: profile ?? {},
        wardrobe: wardrobe ?? [],
      }),
      maxOutputTokens: 900,
      abortSignal: AbortSignal.timeout(25_000),
    })
    if (!output) return res.status(502).json({ error: 'The stylist could not prepare a look. Please try again.' })
    const validIds = new Set((wardrobe ?? []).map((item: { id: string }) => item.id))
    const safeOutput = { ...output, itemIds: output.itemIds.filter((id) => validIds.has(id)) }
    const { data: products, error: productError } = safeOutput.shoppingCategories.length
      ? await supabase.from('product_catalog').select('id,name,brand,category,color,price_inr,product_url,image_url,retailer,verified_at').eq('active', true).gte('verified_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()).in('category', safeOutput.shoppingCategories).order('verified_at', { ascending: false }).limit(8)
      : { data: [], error: null }
    if (productError) return sendDbError(res, productError)
    return res.json({ recommendation: safeOutput, products: products ?? [] })
  } catch (error) {
    console.error('Stylist generation failed:', error instanceof Error ? error.message : 'unknown')
    return res.status(502).json({ error: 'The stylist is having trouble right now. Please try again shortly.' })
  }
})

