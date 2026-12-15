import { randomUUID } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { generateAiObject, getActiveAiProvider } from '../ai.js'
import { requireUser, sendDbError, userRequest } from '../supabase.js'
import { wardrobeSchema } from '../validation.js'

export const wardrobeRouter = Router()
wardrobeRouter.use(requireUser)

wardrobeRouter.post('/analyze', async (req, res) => {
  const body = z.object({ image_data: z.string().min(1).max(7_000_000), image_mime: z.enum(['image/jpeg','image/png','image/webp']) }).safeParse(req.body)
  if (!body.success) return res.status(400).json({ error: 'Upload a JPG, PNG, or WEBP clothing photo.' })
  if (!getActiveAiProvider()) return res.status(503).json({ error: 'AI clothing details need GEMINI_API_KEY or OPENAI_API_KEY in the server environment.' })
  const schema = z.object({ name:z.string().max(120), category:z.enum(['Top','Bottom','Shoes','Layer','Accessory','Ethnicwear']), color:z.string().max(40), style:z.enum(['Casual','Smart casual','Formal','Streetwear','Traditional Indian','Indo-western','Minimalist']), occasions:z.array(z.string().max(50)).max(6), confidence:z.enum(['high','medium','low']) })
  try {
    const encoded = body.data.image_data.replace(/^data:image\/(?:jpeg|png|webp);base64,/, '')
    const output = await generateAiObject({
      schema,
      system: 'Identify the clothing or accessory in this image to help the user catalogue a wardrobe item. Describe only the visible garment/item, its likely category, color and broad style. If a person is wearing it, ignore identity, face, body shape, skin, hair and health. Do not infer brand, fabric certainty, size or price. Keep the category conservative and label uncertain cases with low confidence.',
      prompt: 'Suggest editable wardrobe details for this photo.',
      image: { mimeType: body.data.image_mime, base64: encoded },
      maxOutputTokens: 250,
      abortSignal: AbortSignal.timeout(20_000),
    })
    if (!output) return res.status(502).json({ error: 'Could not identify the clothing details. Add them manually instead.' })
    return res.json({ details: output })
  } catch (error) {
    console.error('Wardrobe photo analysis failed:', error instanceof Error ? error.message : 'unknown')
    return res.status(502).json({ error: 'Photo details could not be prepared. Add the item manually instead.' })
  }
})

wardrobeRouter.get('/', async (req, res) => {
  const { data, error } = await userRequest(req).supabase.from('wardrobe_items').select('*').order('created_at', { ascending: false }).limit(300)
  if (error) return sendDbError(res, error)
  const items = await Promise.all((data ?? []).map(async (item) => {
    if (!item.image_path) return item
    const { data: signed, error: signError } = await userRequest(req).supabase.storage.from('wardrobe').createSignedUrl(item.image_path, 24 * 60 * 60)
    if (signError) return { ...item, image_url: null }
    return { ...item, image_url: signed.signedUrl }
  }))
  return res.json({ items })
})

wardrobeRouter.post('/', async (req, res) => {
  const parsed = wardrobeSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Check the wardrobe item details and try again.', details: z.treeifyError(parsed.error) })
  const { user, supabase } = userRequest(req)
  const { image_data: imageData, image_mime: imageMime, ...item } = parsed.data
  let imagePath = item.image_path ?? null
  if (imageData) {
    if (!imageMime) return res.status(400).json({ error: 'Choose a supported image type.' })
    const encoded = imageData.replace(/^data:image\/(?:jpeg|png|webp);base64,/, '')
    const buffer = Buffer.from(encoded, 'base64')
    if (!buffer.length || buffer.length > 5 * 1024 * 1024) return res.status(413).json({ error: 'Images must be smaller than 5 MB.' })
    const extension = imageMime === 'image/jpeg' ? 'jpg' : imageMime.slice(6)
    imagePath = `${user.id}/${randomUUID()}.${extension}`
    const { error: uploadError } = await supabase.storage.from('wardrobe').upload(imagePath, buffer, { contentType: imageMime, upsert: false })
    if (uploadError) return sendDbError(res, uploadError)
  }
  const { data, error } = await supabase.from('wardrobe_items').insert({ user_id: user.id, ...item, image_path: imagePath }).select('*').single()
  if (error) {
    if (imagePath && !item.image_path) await supabase.storage.from('wardrobe').remove([imagePath])
    return sendDbError(res, error)
  }
  if (data.image_path) {
    const { data: signed, error: signError } = await supabase.storage.from('wardrobe').createSignedUrl(data.image_path, 24 * 60 * 60)
    if (signError) {
      await supabase.from('wardrobe_items').delete().eq('id', data.id)
      await supabase.storage.from('wardrobe').remove([data.image_path])
      return sendDbError(res, signError)
    }
    return res.status(201).json({ item: { ...data, image_url: signed.signedUrl } })
  }
  return res.status(201).json({ item: { ...data, image_url: null } })
})

wardrobeRouter.delete('/:id', async (req, res) => {
  const id = z.string().uuid().safeParse(req.params.id)
  if (!id.success) return res.status(400).json({ error: 'Invalid wardrobe item.' })
  const { supabase } = userRequest(req)
  const { data: item, error: readError } = await supabase.from('wardrobe_items').select('id,image_path').eq('id', id.data).maybeSingle()
  if (readError) return sendDbError(res, readError)
  if (!item) return res.status(404).json({ error: 'Wardrobe item not found.' })
  const { error } = await supabase.from('wardrobe_items').delete().eq('id', id.data)
  if (error) return sendDbError(res, error)
  if (item.image_path) await supabase.storage.from('wardrobe').remove([item.image_path])
  return res.status(204).end()
})
