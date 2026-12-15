import { openai } from '@ai-sdk/openai'
import { generateText, Output } from 'ai'
import { z } from 'zod'

export type AiProvider = 'gemini' | 'openai'

export interface AiImageInput {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp'
  base64: string
}

function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()
}

export function getActiveAiProvider(): AiProvider | null {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase()
  const geminiKey = getGeminiApiKey()
  const openaiKey = process.env.OPENAI_API_KEY?.trim()

  if (configured === 'gemini') return geminiKey ? 'gemini' : null
  if (configured === 'openai') return openaiKey ? 'openai' : null
  if (geminiKey) return 'gemini'
  if (openaiKey) return 'openai'
  return null
}

async function callGemini({
  system,
  prompt,
  image,
  jsonSchema,
  maxOutputTokens,
  abortSignal,
}: {
  system: string
  prompt: string
  image?: AiImageInput
  jsonSchema?: Record<string, unknown>
  maxOutputTokens: number
  abortSignal?: AbortSignal
}): Promise<string> {
  const apiKey = getGeminiApiKey()
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured.')

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'
  const parts: Array<Record<string, unknown>> = [{ text: prompt }]
  if (image) {
    parts.push({
      inlineData: {
        mimeType: image.mimeType,
        data: image.base64,
      },
    })
  }

  const generationConfig: Record<string, unknown> = { maxOutputTokens }
  if (jsonSchema) {
    generationConfig.responseMimeType = 'application/json'
    generationConfig.responseJsonSchema = jsonSchema
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts }],
        generationConfig,
      }),
      signal: abortSignal,
    },
  )

  if (!response.ok) {
    throw new Error(`Gemini API request failed with status ${response.status}.`)
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
  }
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? ''
  return text.trim()
}

export async function generateAiText({
  system,
  prompt,
  maxOutputTokens,
  abortSignal,
}: {
  system: string
  prompt: string
  maxOutputTokens: number
  abortSignal?: AbortSignal
}): Promise<string> {
  const provider = getActiveAiProvider()
  if (!provider) throw new Error('No AI provider key is configured.')

  if (provider === 'gemini') {
    return callGemini({ system, prompt, maxOutputTokens, abortSignal })
  }

  const { text } = await generateText({
    model: openai(process.env.OPENAI_MODEL || 'gpt-5'),
    system,
    prompt,
    maxOutputTokens,
    abortSignal,
  })
  return text
}

export async function generateAiObject<TSchema extends z.ZodType>({
  system,
  prompt,
  schema,
  image,
  maxOutputTokens,
  abortSignal,
}: {
  system: string
  prompt: string
  schema: TSchema
  image?: AiImageInput
  maxOutputTokens: number
  abortSignal?: AbortSignal
}): Promise<z.infer<TSchema> | null> {
  const provider = getActiveAiProvider()
  if (!provider) throw new Error('No AI provider key is configured.')

  if (provider === 'gemini') {
    const jsonSchema = z.toJSONSchema(schema) as Record<string, unknown>
    const raw = await callGemini({
      system,
      prompt,
      image,
      jsonSchema,
      maxOutputTokens,
      abortSignal,
    })
    if (!raw) return null
    return schema.parse(JSON.parse(raw))
  }

  const { output } = await generateText({
    model: openai(process.env.OPENAI_MODEL || 'gpt-5'),
    output: Output.object({ schema }),
    system,
    ...(image
      ? {
          messages: [
            {
              role: 'user' as const,
              content: [
                { type: 'text' as const, text: prompt },
                { type: 'file' as const, mediaType: image.mimeType, data: Buffer.from(image.base64, 'base64') },
              ],
            },
          ],
        }
      : { prompt }),
    maxOutputTokens,
    abortSignal,
  })
  return (output as z.output<TSchema> | undefined) ?? null
}
