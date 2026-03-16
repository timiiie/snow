import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, ilike, or } from 'drizzle-orm'
import { db } from '../db/index.js'
import { locations } from '../db/schema.js'
import { requireAuth } from '../middleware/auth.js'

const router = new Hono()
router.use('*', requireAuth)

const locationBody = z.object({
  name:        z.string().min(1).max(255),
  building:    z.string().default(''),
  address:     z.string().default(''),
  floor:       z.string().default(''),
  description: z.string().default(''),
  mapUrl:      z.string().default(''),
})

router.get('/', async (c) => {
  const search = c.req.query('q') ?? ''
  const rows = search
    ? await db.select().from(locations).where(
        or(ilike(locations.name, `%${search}%`), ilike(locations.building, `%${search}%`))
      )
    : await db.select().from(locations)
  return c.json(rows)
})

router.get('/:id', async (c) => {
  const [loc] = await db.select().from(locations)
    .where(eq(locations.id, c.req.param('id'))).limit(1)
  if (!loc) return c.json({ error: 'Location not found' }, 404)
  return c.json(loc)
})

router.post('/', zValidator('json', locationBody), async (c) => {
  const body = c.req.valid('json')
  const [loc] = await db.insert(locations).values(body).returning()
  return c.json(loc, 201)
})

router.put('/:id', zValidator('json', locationBody.partial()), async (c) => {
  const { id } = c.req.param()
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(locations).where(eq(locations.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Location not found' }, 404)

  const [updated] = await db.update(locations).set({
    ...body,
    updatedAt: new Date(),
  }).where(eq(locations.id, id)).returning()
  return c.json(updated)
})

router.delete('/:id', async (c) => {
  const { id } = c.req.param()
  const [existing] = await db.select().from(locations).where(eq(locations.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Location not found' }, 404)
  await db.delete(locations).where(eq(locations.id, id))
  return c.json({ message: 'Location deleted' })
})

export default router
