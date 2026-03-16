import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, desc, and } from 'drizzle-orm'
import { db } from '../db/index.js'
import { auditLog } from '../db/schema.js'
import { requireAuth } from '../middleware/auth.js'

const router = new Hono()
router.use('*', requireAuth)

const auditBody = z.object({
  action:       z.string().min(1),
  resource:     z.string().min(1),
  resourceType: z.enum([
    'document', 'asset', 'user', 'password', 'settings', 'system',
    'checklist', 'location', 'contact',
  ]),
  userId:    z.string().uuid().nullable().default(null),
  userLabel: z.string().min(1),
  status:    z.enum(['success', 'warning', 'error']).default('success'),
})

router.get('/', async (c) => {
  const resourceType = c.req.query('resourceType')
  const userId       = c.req.query('userId')
  const limit        = Math.min(Number(c.req.query('limit') ?? 100), 500)
  const offset       = Number(c.req.query('offset') ?? 0)

  const conditions = []
  if (resourceType) conditions.push(eq(auditLog.resourceType, resourceType as any))
  if (userId)       conditions.push(eq(auditLog.userId, userId))

  const rows = conditions.length
    ? await db.select().from(auditLog)
        .where(and(...conditions))
        .orderBy(desc(auditLog.createdAt))
        .limit(limit)
        .offset(offset)
    : await db.select().from(auditLog)
        .orderBy(desc(auditLog.createdAt))
        .limit(limit)
        .offset(offset)

  return c.json(rows)
})

router.post('/', zValidator('json', auditBody), async (c) => {
  const body = c.req.valid('json')
  const [entry] = await db.insert(auditLog).values(body).returning()
  return c.json(entry, 201)
})

export default router
