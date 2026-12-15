import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'
import { Router } from 'express'
import { z } from 'zod'
import { rateLimit } from 'express-rate-limit'
import { requireUser, userRequest } from '../supabase.js'

export const assistantRouter = Router()
assistantRouter.use(requireUser, rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, keyGenerator: (req) => userRequest(req).user.id }))

assistantRouter.post('/', async (req, res) => {
  const schema = z.object({ message: z.string().trim().min(1).max(1200), context: z.record(z.string(), z.unknown()).optional() }).strict()
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Write a short question and try again.' })
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'Personal Assistant needs an OpenAI API key in the server environment.' })
  try {
    const { text } = await generateText({
      model: openai(process.env.OPENAI_MODEL || 'gpt-5'),
      system: 'You are PersonalOS, a warm and practical personal style and routine assistant for adults in India. Give concise, actionable advice about outfits, wardrobe care, personal colour preferences, grooming routines, shopping, and healthy habits. Never diagnose a health, skin, or hair condition; never prescribe treatment, shame bodies, or imply appearance details can be inferred from a photo. If a question is medical, recommend a qualified clinician. Never invent product brands, prices, links, or availability. Use the supplied self-reported context only when relevant.',
      prompt: JSON.stringify({ question: parsed.data.message, userProvidedContext: parsed.data.context ?? {} }),
      maxOutputTokens: 550,
      abortSignal: AbortSignal.timeout(20_000),
    })
    return res.json({ answer: text })
  } catch (error) {
    console.error('Assistant generation failed:', error instanceof Error ? error.message : 'unknown')
    return res.status(502).json({ error: 'Your assistant is taking a moment. Please try again.' })
  }
})

