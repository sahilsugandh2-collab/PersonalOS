import { Router } from 'express'
import { z } from 'zod'
import { requireUser, sendDbError, userRequest } from '../supabase.js'

export const looksRouter = Router()
looksRouter.use(requireUser)

looksRouter.get('/', async (req, res) => {
  const { data, error } = await userRequest(req).supabase.from('saved_looks').select('*').order('created_at', { ascending: false }).limit(100)
  if (error) return sendDbError(res, error)
  return res.json({ looks: data })
})

looksRouter.post('/', async (req, res) => {
  const bodySchema = z.object({ occasion: z.string().trim().min(1).max(60), style: z.string().trim().min(1).max(60), item_ids: z.array(z.string().uuid()).max(30), recommendation: z.record(z.string(), z.unknown()) }).strict()
  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid saved look.' })
  const { user, supabase } = userRequest(req)
  if (parsed.data.item_ids.length) {
    const { data: owned, error: verifyError } = await supabase.from('wardrobe_items').select('id').in('id', parsed.data.item_ids)
    if (verifyError) return sendDbError(res, verifyError)
    if (new Set(owned?.map((item) => item.id)).size !== new Set(parsed.data.item_ids).size) return res.status(400).json({ error: 'A look can only include pieces from your wardrobe.' })
  }
  const { data, error } = await supabase.from('saved_looks').insert({ user_id: user.id, ...parsed.data }).select('*').single()
  if (error) return sendDbError(res, error)
  return res.status(201).json({ look: data })
})

looksRouter.delete('/:id', async (req, res) => {
  const id = z.string().uuid().safeParse(req.params.id)
  if (!id.success) return res.status(400).json({ error: 'Invalid saved look.' })
  const { error, count } = await userRequest(req).supabase.from('saved_looks').delete({ count: 'exact' }).eq('id', id.data)
  if (error) return sendDbError(res, error)
  if (!count) return res.status(404).json({ error: 'Saved look not found.' })
  return res.status(204).end()
})

