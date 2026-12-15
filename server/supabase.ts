import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import type { NextFunction, Request, Response } from 'express'

export type UserRequest = Request & { user: User; supabase: SupabaseClient }

export function userRequest(req: Request): UserRequest {
  return req as UserRequest
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.header('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : ''
  if (!token) return res.status(401).json({ error: 'Sign in to continue.' })

  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return res.status(503).json({ error: 'Supabase is not configured. Add server environment variables.' })

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) return res.status(401).json({ error: 'Your session is invalid or expired. Please sign in again.' })
  Object.assign(req, { user: data.user, supabase })
  next()
}

export function sendDbError(res: Response, error: { code?: string; message: string }) {
  console.error('Supabase request failed:', error.code ?? 'unknown', error.message)
  return res.status(500).json({ error: 'We could not save that right now. Please try again.' })
}

