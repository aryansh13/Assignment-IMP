import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { db } from '../lib/db.js'
import * as bcrypt from 'bcrypt'
import { sign } from 'hono/jwt'

const app = new Hono()

// Skema validasi untuk signup
const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().optional(),
})

// Skema validasi untuk login
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
})

// Rute: POST /api/auth/signup
app.post('/signup', zValidator('json', signupSchema), async (c) => {
    const data = c.req.valid('json')

    try {
        // Cek apakah email sudah ada
        const existingUser = await db.user.findUnique({
            where: { email: data.email },
        })
        if (existingUser) {
            return c.json({ error: 'Email already in use' }, 409)
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(data.password, 10)

        // Buat user baru
        const user = await db.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                name: data.name,
            },
        })

        return c.json({ message: 'User created successfully', userId: user.id }, 201)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// Rute: POST /api/auth/login
app.post('/login', zValidator('json', loginSchema), async (c) => {
    const data = c.req.valid('json')

    try {
        // Cari user berdasarkan email
        const user = await db.user.findUnique({
            where: { email: data.email },
        })
        if (!user) {
            return c.json({ error: 'Invalid credentials' }, 401)
        }

        // Bandingkan password
        const isPasswordValid = await bcrypt.compare(data.password, user.password)
        if (!isPasswordValid) {
            return c.json({ error: 'Invalid credentials' }, 401)
        }

        // Buat JWT
        const secret = process.env.JWT_SECRET || 'secret'
        const payload = {
            id: user.id,
            email: user.email,
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // Token berlaku 24 jam
        }
        const token = await sign(payload, secret)

        return c.json({ token, user: { id: user.id, email: user.email, name: user.name } })
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

export default app