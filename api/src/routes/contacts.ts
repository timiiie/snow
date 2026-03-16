import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, ilike, or } from 'drizzle-orm'
import { db } from '../db/index.js'
import { contacts } from '../db/schema.js'
import { requireAuth } from '../middleware/auth.js'

const router = new Hono()
router.use('*', requireAuth)

const contactBody = z.object({
  name:        z.string().min(1).max(255),
  email:       z.string().email().or(z.literal('')).default(''),
  phone:       z.string().default(''),
  department:  z.string().default(''),
  title:       z.string().default(''),
  avatarBg:    z.string().default('#EBF5FF'),
  avatarColor: z.string().default('#2563EB'),
})

router.get('/', async (c) => {
  const search     = c.req.query('q') ?? ''
  const department = c.req.query('department')

  let query = db.select().from(contacts)

  if (search) {
    const rows = await query.where(
      or(ilike(contacts.name, `%${search}%`), ilike(contacts.email, `%${search}%`),
         ilike(contacts.department, `%${search}%`))
    )
    return c.json(rows)
  }

  if (department) {
    const rows = await query.where(eq(contacts.department, department))
    return c.json(rows)
  }

  return c.json(await query)
})

router.get('/:id', async (c) => {
  const [contact] = await db.select().from(contacts)
    .where(eq(contacts.id, c.req.param('id'))).limit(1)
  if (!contact) return c.json({ error: 'Contact not found' }, 404)
  return c.json(contact)
})

router.post('/', zValidator('json', contactBody), async (c) => {
  const body = c.req.valid('json')
  const [contact] = await db.insert(contacts).values(body).returning()
  return c.json(contact, 201)
})

router.put('/:id', zValidator('json', contactBody.partial()), async (c) => {
  const { id } = c.req.param()
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(contacts).where(eq(contacts.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Contact not found' }, 404)

  const [updated] = await db.update(contacts).set({
    ...body,
    updatedAt: new Date(),
  }).where(eq(contacts.id, id)).returning()
  return c.json(updated)
})

router.delete('/:id', async (c) => {
  const { id } = c.req.param()
  const [existing] = await db.select().from(contacts).where(eq(contacts.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Contact not found' }, 404)
  await db.delete(contacts).where(eq(contacts.id, id))
  return c.json({ message: 'Contact deleted' })
})

export default router
