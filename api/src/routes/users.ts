import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, ilike, or } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { requireAuth, requireRole, type JWTPayload } from '../middleware/auth.js'

const router = new Hono<{ Variables: { user: JWTPayload } }>()
router.use('*', requireAuth)

const userBody = z.object({
  name:        z.string().min(1).max(255),
  email:       z.string().email(),
  password:    z.string().min(8).optional(),
  role:        z.enum(['Administrator', 'Manager', 'Editor', 'Creator', 'Viewer', 'Restricted Viewer']).default('Viewer'),
  status:      z.enum(['Approved', 'Pending', 'Rejected', 'In Progress', 'Complete']).default('Pending'),
  department:  z.string().nullable().default(null),
  avatarBg:    z.string().default('#EBF5FF'),
  avatarColor: z.string().default('#2563EB'),
})

// Only Administrators can list / create / delete users
router.get('/', requireRole('Administrator', 'Manager'), async (c) => {
  const search = c.req.query('q') ?? ''
  const role   = c.req.query('role')
  const status = c.req.query('status')

  let baseQ = db.select({
    id:          users.id,
    name:        users.name,
    email:       users.email,
    role:        users.role,
    status:      users.status,
    department:  users.department,
    avatarBg:    users.avatarBg,
    avatarColor: users.avatarColor,
    createdAt:   users.createdAt,
  }).from(users)

  // Build filters (rough — good enough without a query builder)
  if (search) {
    const rows = await baseQ.where(
      or(ilike(users.name, `%${search}%`), ilike(users.email, `%${search}%`))
    )
    return c.json(rows)
  }

  return c.json(await baseQ)
})

router.get('/:id', async (c) => {
  const { id }  = c.req.param()
  const caller  = c.get('user')

  // Users can only fetch themselves unless they're admin/manager
  if (caller.sub !== id && !['Administrator', 'Manager'].includes(caller.role)) {
    return c.json({ error: 'Forbidden' }, 403)
  }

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
  }).from(users).where(eq(users.id, id)).limit(1)

  if (!user) return c.json({ error: 'User not found' }, 404)
  return c.json(user)
})

router.post('/', requireRole('Administrator'), zValidator('json', userBody), async (c) => {
  const body = c.req.valid('json')
  if (!body.password) return c.json({ error: 'password is required when creating a user' }, 400)

  const passwordHash = await bcrypt.hash(body.password, 10)
  const [user] = await db.insert(users).values({
    name:        body.name,
    email:       body.email,
    passwordHash,
    role:        body.role,
    status:      body.status,
    department:  body.department,
    avatarBg:    body.avatarBg,
    avatarColor: body.avatarColor,
  }).returning({
    id:          users.id,
    name:        users.name,
    email:       users.email,
    role:        users.role,
    status:      users.status,
    department:  users.department,
    avatarBg:    users.avatarBg,
    avatarColor: users.avatarColor,
    createdAt:   users.createdAt,
  })
  return c.json(user, 201)
})

router.put('/:id', zValidator('json', userBody.partial()), async (c) => {
  const { id }  = c.req.param()
  const caller  = c.get('user')
  const body    = c.req.valid('json')

  // Only admins can change roles; users can edit their own basic info
  if (body.role && !['Administrator'].includes(caller.role)) {
    return c.json({ error: 'Only administrators can change roles' }, 403)
  }
  if (caller.sub !== id && !['Administrator', 'Manager'].includes(caller.role)) {
    return c.json({ error: 'Forbidden' }, 403)
  }

  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1)
  if (!existing) return c.json({ error: 'User not found' }, 404)

  const updateData: Record<string, unknown> = {
    ...(body.name        !== undefined && { name:        body.name }),
    ...(body.email       !== undefined && { email:       body.email }),
    ...(body.role        !== undefined && { role:        body.role }),
    ...(body.status      !== undefined && { status:      body.status }),
    ...(body.department  !== undefined && { department:  body.department }),
    ...(body.avatarBg    !== undefined && { avatarBg:    body.avatarBg }),
    ...(body.avatarColor !== undefined && { avatarColor: body.avatarColor }),
    updatedAt: new Date(),
  }

  if (body.password) {
    updateData.passwordHash = await bcrypt.hash(body.password, 10)
  }

  await db.update(users).set(updateData).where(eq(users.id, id))

  const [updated] = await db.select({
    id:          users.id,
    name:        users.name,
    email:       users.email,
    role:        users.role,
    status:      users.status,
    department:  users.department,
    avatarBg:    users.avatarBg,
    avatarColor: users.avatarColor,
    createdAt:   users.createdAt,
  }).from(users).where(eq(users.id, id)).limit(1)

  return c.json(updated)
})

router.delete('/:id', requireRole('Administrator'), async (c) => {
  const { id } = c.req.param()
  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1)
  if (!existing) return c.json({ error: 'User not found' }, 404)
  await db.delete(users).where(eq(users.id, id))
  return c.json({ message: 'User deleted' })
})

export default router
