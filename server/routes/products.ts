import { Router } from 'express'
import { z } from 'zod'
import { requireUser, sendDbError, userRequest } from '../supabase.js'

export const productsRouter = Router()
productsRouter.use(requireUser)

productsRouter.get('/', async (req, res) => {
  const query = z.object({ category: z.string().max(60).optional(), occasion: z.string().max(60).optional(), limit: z.coerce.number().int().min(1).max(40).default(12) }).safeParse(req.query)
  if (!query.success) return res.status(400).json({ error: 'Invalid product search.' })
  let request = userRequest(req).supabase.from('product_catalog').select('id,name,brand,category,color,price_inr,product_url,image_url,retailer,verified_at').eq('active', true).order('verified_at', { ascending: false }).limit(query.data.limit)
  if (query.data.category) request = request.ilike('category', query.data.category)
  if (query.data.occasion) request = request.contains('occasions', [query.data.occasion])
  const { data, error } = await request
  if (error) return sendDbError(res, error)
  return res.json({ products: data })
})

