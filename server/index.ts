import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { looksRouter } from './routes/looks.js'
import { assistantRouter } from './routes/assistant.js'
import { productsRouter } from './routes/products.js'
import { profileRouter } from './routes/profile.js'
import { stylistRouter } from './routes/stylist.js'
import { wardrobeRouter } from './routes/wardrobe.js'
import { workspaceRouter } from './routes/workspace.js'

const app = express()
const port = Number(process.env.PORT || 3001)
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: process.env.WEB_ORIGIN || 'http://localhost:5173', methods: ['GET', 'POST', 'PUT', 'DELETE'], allowedHeaders: ['Content-Type', 'Authorization'] }))
app.use(express.json({ limit: '7mb' }))

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'personalos-api' }))
app.use('/api/profile', profileRouter)
app.use('/api/wardrobe', wardrobeRouter)
app.use('/api/looks', looksRouter)
app.use('/api/products', productsRouter)
app.use('/api/stylist', stylistRouter)
app.use('/api/assistant', assistantRouter)
app.use('/api/workspace', workspaceRouter)

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API error:', err instanceof Error ? err.message : 'unknown')
  if (res.headersSent) return
  return res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

app.listen(port, () => console.log(`PersonalOS API listening on http://localhost:${port}`))

