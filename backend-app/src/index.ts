import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'
import 'dotenv/config' // Muat .env

import authRoutes from './routes/auth.js'
import postRoutes from './routes/posts.js'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use(
  '*',
  cors({
    origin: 'http://localhost:3000', // Sesuaikan dengan URL frontend Anda
    credentials: true,
  })
)

// Rute utama
app.get('/', (c) => {
  return c.text('Selamat Datang di Hono API!')
})

// Grup rute API
const api = app.basePath('/api')
api.route('/auth', authRoutes)
api.route('/posts', postRoutes)

// Error handling
app.onError((err, c) => {
  console.error(`${err}`)
  return c.json({ error: 'Internal server error', details: err.message }, 500)
})

// Jalankan server
const port = 8000
console.log(`Server is running on port ${port}`)

serve({
  fetch: app.fetch,
  port,
})