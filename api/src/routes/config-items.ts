import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, and, ilike, or } from 'drizzle-orm'
import { db } from '../db/index.js'
import { configurationItems } from '../db/schema.js'
import { requireAuth } from '../middleware/auth.js'

const router = new Hono()
router.use('*', requireAuth)

const ciBody = z.object({
  name:       z.string().min(1).max(255),
  type:       z.enum(['Server', 'Workstation', 'Network Device', 'Printer',
                      'Access Point', 'Switch', 'Firewall', 'Other']).default('Other'),
  ip:         z.string().default(''),
  serial:     z.string().default(''),
  os:         z.string().default(''),
  vendor:     z.string().default(''),
  locationId: z.string().uuid().nullable().default(null),
  status:     z.enum(['Active', 'Inactive', 'Decommissioned']).default('Active'),
  notes:      z.string().default(''),
})

router.get('/', async (c) => {
  const search = c.req.query('q') ?? ''
  const type   = c.req.query('type')
  const status = c.req.query('status')

  const conditions = []
  if (search) conditions.push(or(
    ilike(configurationItems.name, `%${search}%`),
    ilike(configurationItems.ip, `%${search}%`),
    ilike(configurationItems.serial, `%${search}%`),
  ))
  if (type)   conditions.push(eq(configurationItems.type, type as any))
  if (status) conditions.push(eq(configurationItems.status, status as any))

  const rows = conditions.length
    ? await db.select().from(configurationItems).where(and(...conditions))
    : await db.select().from(configurationItems)

  return c.json(rows)
})

router.get('/:id', async (c) => {
  const [ci] = await db.select().from(configurationItems)
    .where(eq(configurationItems.id, c.req.param('id'))).limit(1)
  if (!ci) return c.json({ error: 'Configuration item not found' }, 404)
  return c.json(ci)
})

router.post('/', zValidator('json', ciBody), async (c) => {
  const body = c.req.valid('json')
  const [ci] = await db.insert(configurationItems).values(body).returning()
  return c.json(ci, 201)
})

router.put('/:id', zValidator('json', ciBody.partial()), async (c) => {
  const { id } = c.req.param()
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(configurationItems)
    .where(eq(configurationItems.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Configuration item not found' }, 404)

  const [updated] = await db.update(configurationItems).set({
    ...body,
    updatedAt: new Date(),
  }).where(eq(configurationItems.id, id)).returning()
  return c.json(updated)
})

router.delete('/:id', async (c) => {
  const { id } = c.req.param()
  const [existing] = await db.select().from(configurationItems)
    .where(eq(configurationItems.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Configuration item not found' }, 404)
  await db.delete(configurationItems).where(eq(configurationItems.id, id))
  return c.json({ message: 'Configuration item deleted' })
})

export default router
