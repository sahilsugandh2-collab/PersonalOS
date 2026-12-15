import { randomUUID } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { requireUser, sendDbError, userRequest } from '../supabase.js'
import { wardrobeSchema } from '../validation.js'

export const wardrobeRouter = Router()
wardrobeRouter.use(requireUser)

wardrobeRouter.get('/', async (req, res) => {
  const { data, error } = await userRequest(req).supabase.from('wardrobe_items').select('*').order('created_at', { ascending: false }).limit(300)
  if (error) return sendDbError(res, error)
  const items = await Promise.all((data ?? []).map(async (item) => {
    if (!item.image_path) return item
    const { data: signed, error: signError } = await userRequest(req).supabase.storage.from('wardrobe').createSignedUrl(item.image_path, 30 * 60)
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
  return res.status(201).json({ item: data })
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

