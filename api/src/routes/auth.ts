import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { signToken, requireAuth } from '../middleware/auth.js'

const router = new Hono()

// POST /auth/login
router.post('/login',
  zValidator('json', z.object({
    email:    z.string().email(),
    password: z.string().min(1),
  })),
  async (c) => {
    const { email, password } = c.req.valid('json')

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    const token = await signToken({
      sub:   user.id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    })

    return c.json({
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
        avatarBg:    user.avatarBg,
        avatarColor: user.avatarColor,
      },
    })
  }
)

// GET /auth/me — returns current user from token
router.get('/me', requireAuth, async (c) => {
  const { sub } = c.get('user')
  const [user] = await db.select({
    id:          users.id,
    name:        users.name,
    email:       users.email,
    role:        users.role,
    status:      users.status,
    department:  users.department,
    avatarBg:    users.avatarBg,
    avatarColor: users.avatarColor,
    createdAt:   users.createdAt,
  }).from(users).where(eq(users.id, sub)).limit(1)

  if (!user) return c.json({ error: 'User not found' }, 404)
  return c.json(user)
})

// POST /auth/logout — client-side token drop; server just acknowledges
router.post('/logout', requireAuth, (c) => {
  return c.json({ message: 'Logged out successfully' })
})

export default router
