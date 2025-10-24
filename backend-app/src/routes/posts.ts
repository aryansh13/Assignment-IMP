import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { db } from '../lib/db.js'
import { authMiddleware } from '../middleware/auth.js'

const app = new Hono()

// Skema validasi untuk membuat/mengedit post
const postSchema = z.object({
  title: z.string().min(3),
  content: z.string().optional(),
})

// === Rute Publik ===

// GET /api/posts (Daftar semua post dengan pagination)
app.get('/', async (c) => {
  const page = parseInt(c.req.query('page') || '1')
  const limit = parseInt(c.req.query('limit') || '10')
  const skip = (page - 1) * limit

  try {
    const [posts, total] = await db.$transaction([
      db.post.findMany({
        skip: skip,
        take: limit,
        include: { author: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      db.post.count(),
    ])

    return c.json({
      data: posts,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return c.json({ error: 'Failed to fetch posts' }, 500)
  }
})

// GET /api/posts/:id (Lihat detail post)
app.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  try {
    const post = await db.post.findUnique({
      where: { id },
      include: { author: { select: { id: true, name: true, email: true } } },
    })
    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }
    return c.json(post)
  } catch (error) {
    return c.json({ error: 'Failed to fetch post' }, 500)
  }
})

// === Rute Terproteksi ===

// Gunakan middleware auth untuk semua rute di bawah ini
app.use('/*', authMiddleware)

// POST /api/posts (Membuat post baru)
app.post('/', zValidator('json', postSchema), async (c) => {
  const data = c.req.valid('json')
  const userId = c.get('jwtPayload').id

  try {
    const newPost = await db.post.create({
      data: {
        title: data.title,
        content: data.content,
        authorId: userId,
        published: true, // Langsung publish
      },
    })
    return c.json(newPost, 201)
  } catch (error) {
    return c.json({ error: 'Failed to create post' }, 500)
  }
})

// PUT /api/posts/:id (Mengedit post)
app.put('/:id', zValidator('json', postSchema), async (c) => {
  const id = parseInt(c.req.param('id'))
  const data = c.req.valid('json')
  const userId = c.get('jwtPayload').id

  try {
    // Cek apakah post ada dan milik user
    const post = await db.post.findUnique({
      where: { id },
    })
    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }
    if (post.authorId !== userId) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    // Update post
    const updatedPost = await db.post.update({
      where: { id },
      data: {
        title: data.title,
        content: data.content,
      },
    })
    return c.json(updatedPost)
  } catch (error) {
    return c.json({ error: 'Failed to update post' }, 500)
  }
})

// DELETE /api/posts/:id (Menghapus post)
app.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  const userId = c.get('jwtPayload').id

  try {
    // Cek apakah post ada dan milik user
    const post = await db.post.findUnique({
      where: { id },
    })
    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }
    if (post.authorId !== userId) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    // Hapus post
    await db.post.delete({
      where: { id },
    })
    return c.json({ message: 'Post deleted' })
  } catch (error) {
    return c.json({ error: 'Failed to delete post' }, 500)
  }
})

export default app