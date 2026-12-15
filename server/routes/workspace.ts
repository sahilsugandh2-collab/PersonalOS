import { Router } from 'express'
import { z } from 'zod'
import { requireUser, sendDbError, userRequest } from '../supabase.js'

export const workspaceRouter = Router()
workspaceRouter.use(requireUser)
const kinds = ['routine', 'fitness', 'progress', 'colour', 'hair', 'skin', 'haircare', 'settings', 'assistant'] as const
const kindSchema = z.enum(kinds)
const dataSchema = z.record(z.string(), z.unknown())

workspaceRouter.get('/:kind', async (req, res) => {
  const kind = kindSchema.safeParse(req.params.kind)
  if (!kind.success) return res.status(404).json({ error: 'Workspace section not found.' })
  const { data, error } = await userRequest(req).supabase.from('workspace_records').select('*').eq('kind', kind.data).order('updated_at', { ascending: false }).limit(100)
  if (error) return sendDbError(res, error)
  return res.json({ records: data })
})

workspaceRouter.post('/:kind', async (req, res) => {
  const kind = kindSchema.safeParse(req.params.kind)
  const body = dataSchema.safeParse(req.body?.data)
  if (!kind.success || !body.success) return res.status(400).json({ error: 'Invalid workspace update.' })
  const { user, supabase } = userRequest(req)
  const { data, error } = await supabase.from('workspace_records').insert({ user_id: user.id, kind: kind.data, data: body.data }).select('*').single()
  if (error) return sendDbError(res, error)
  return res.status(201).json({ record: data })
})

workspaceRouter.delete('/:kind/:id', async (req, res) => {
  const kind = kindSchema.safeParse(req.params.kind)
  const id = z.string().uuid().safeParse(req.params.id)
  if (!kind.success || !id.success) return res.status(400).json({ error: 'Invalid workspace record.' })
  const { error, count } = await userRequest(req).supabase.from('workspace_records').delete({ count: 'exact' }).eq('id', id.data).eq('kind', kind.data)
  if (error) return sendDbError(res, error)
  if (!count) return res.status(404).json({ error: 'Workspace record not found.' })
  return res.status(204).end()
})
