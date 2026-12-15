import { Router } from 'express'
import { z } from 'zod'
import { requireUser, sendDbError, userRequest } from '../supabase.js'
import { profileSchema } from '../validation.js'

export const profileRouter = Router()
profileRouter.use(requireUser)

profileRouter.get('/', async (req, res) => {
  const { data, error } = await userRequest(req).supabase.from('profiles').select('*').maybeSingle()
  if (error) return sendDbError(res, error)
  return res.json({ profile: data })
})

profileRouter.put('/', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Check the profile fields and try again.', details: z.treeifyError(parsed.error) })
  const { user, supabase } = userRequest(req)
  const { data: previous, error: readError } = await supabase.from('profiles').select('*').maybeSingle()
  if (readError) return sendDbError(res, readError)
  const { data, error } = await supabase.from('profiles').upsert({ ...previous, ...parsed.data, user_id: user.id, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }).select('*').single()
  if (error) return sendDbError(res, error)
  return res.json({ profile: data })
})

profileRouter.post('/onboarding/complete', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body)
  if (!parsed.success || !parsed.data.display_name?.trim()) return res.status(400).json({ error: 'Add your name to finish setting up your profile.' })
  const { user, supabase } = userRequest(req)
  const { data, error } = await supabase.from('profiles').upsert({
    ...parsed.data,
    user_id: user.id,
    onboarding_completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' }).select('*').single()
  if (error) return sendDbError(res, error)
  return res.json({ profile: data })
})

profileRouter.post('/release-dismissal', async (req, res) => {
  const parsed = z.object({ release_id: z.string().trim().min(1).max(80) }).strict().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid update notice.' })
  const { user, supabase } = userRequest(req)
  const { data, error } = await supabase.from('profiles').update({ last_seen_release_id: parsed.data.release_id }).eq('user_id', user.id).select('last_seen_release_id').single()
  if (error) return sendDbError(res, error)
  return res.json({ last_seen_release_id: data.last_seen_release_id })
})

profileRouter.get('/check-ins', async (req, res) => {
  const { data, error } = await userRequest(req).supabase.from('profile_checkins').select('id,height_cm,weight_kg,skin_type,hair_type,created_at').order('created_at', { ascending: false }).limit(24)
  if (error) return sendDbError(res, error)
  return res.json({ checkIns: data })
})

profileRouter.post('/check-ins', async (req, res) => {
  const parsed = profileSchema.pick({ height_cm: true, weight_kg: true, skin_type: true, hair_type: true }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Check the profile fields and try again.' })
  const { user, supabase } = userRequest(req)
  const { data: previous, error: readError } = await supabase.from('profiles').select('height_cm,weight_kg,skin_type,hair_type').maybeSingle()
  if (readError) return sendDbError(res, readError)
  const snapshot = { ...previous, ...parsed.data }
  const { data, error } = await supabase.from('profile_checkins').insert({ user_id: user.id, ...snapshot }).select('*').single()
  if (error) return sendDbError(res, error)
  const { error: updateError } = await supabase.from('profiles').upsert({ ...previous, ...snapshot, user_id: user.id, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
  if (updateError) return sendDbError(res, updateError)
  return res.status(201).json({ checkIn: data })
})
