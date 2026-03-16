import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, and, ilike, or } from 'drizzle-orm'
import { db } from '../db/index.js'
import { credentials, credentialFolders } from '../db/schema.js'
import { requireAuth, type JWTPayload } from '../middleware/auth.js'

const router = new Hono<{ Variables: { user: JWTPayload } }>()
router.use('*', requireAuth)

const folderBody = z.object({
  name:  z.string().min(1).max(255),
  color: z.string().default('#95A4FC'),
})

const credBody = z.object({
  site:              z.string().min(1),
  username:          z.string().min(1),
  passwordEncrypted: z.string().min(1),
  url:               z.string().default(''),
  category:          z.enum(['Development', 'Infrastructure', 'Design', 'Productivity',
                             'Communication', 'Finance', 'Social', 'Personal', 'Other']).default('Other'),
  notes:             z.string().default(''),
  color:             z.string().default('#F0F9FF'),
  textColor:         z.string().default('#0284C7'),
  folderId:          z.string().uuid().nullable().default(null),
})

// ── Folders ────────────────────────────────────────────────────────────────────

router.get('/folders', async (c) => {
  const user = c.get('user')
  const rows = await db.select().from(credentialFolders)
    .where(eq(credentialFolders.ownerId, user.sub))
  return c.json(rows)
})

router.post('/folders', zValidator('json', folderBody), async (c) => {
  const user = c.get('user')
  const body = c.req.valid('json')
  const [folder] = await db.insert(credentialFolders).values({
    name:    body.name,
    color:   body.color,
    ownerId: user.sub,
  }).returning()
  return c.json(folder, 201)
})

router.put('/folders/:id', zValidator('json', folderBody.partial()), async (c) => {
  const { id } = c.req.param()
  const user   = c.get('user')
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(credentialFolders)
    .where(and(eq(credentialFolders.id, id), eq(credentialFolders.ownerId, user.sub)))
    .limit(1)
  if (!existing) return c.json({ error: 'Folder not found' }, 404)

  const [updated] = await db.update(credentialFolders).set({
    ...(body.name  !== undefined && { name:  body.name }),
    ...(body.color !== undefined && { color: body.color }),
  }).where(eq(credentialFolders.id, id)).returning()
  return c.json(updated)
})

router.delete('/folders/:id', async (c) => {
  const { id } = c.req.param()
  const user   = c.get('user')
  const [existing] = await db.select().from(credentialFolders)
    .where(and(eq(credentialFolders.id, id), eq(credentialFolders.ownerId, user.sub)))
    .limit(1)
  if (!existing) return c.json({ error: 'Folder not found' }, 404)
  await db.delete(credentialFolders).where(eq(credentialFolders.id, id))
  return c.json({ message: 'Folder deleted' })
})

// ── Credentials ────────────────────────────────────────────────────────────────

router.get('/', async (c) => {
  const user     = c.get('user')
  const search   = c.req.query('q') ?? ''
  const folderId = c.req.query('folderId')

  const conditions = [eq(credentials.ownerId, user.sub)]
  if (search)   conditions.push(or(ilike(credentials.site, `%${search}%`), ilike(credentials.username, `%${search}%`))!)
  if (folderId) conditions.push(eq(credentials.folderId, folderId))

  const rows = await db.select().from(credentials).where(and(...conditions))
  return c.json(rows)
})

router.get('/:id', async (c) => {
  const { id } = c.req.param()
  const user   = c.get('user')
  const [cred] = await db.select().from(credentials)
    .where(and(eq(credentials.id, id), eq(credentials.ownerId, user.sub)))
    .limit(1)
  if (!cred) return c.json({ error: 'Credential not found' }, 404)
  return c.json(cred)
})

router.post('/', zValidator('json', credBody), async (c) => {
  const user = c.get('user')
  const body = c.req.valid('json')
  const [cred] = await db.insert(credentials).values({
    ...body,
    ownerId: user.sub,
  }).returning()
  return c.json(cred, 201)
})

router.put('/:id', zValidator('json', credBody.partial()), async (c) => {
  const { id } = c.req.param()
  const user   = c.get('user')
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(credentials)
    .where(and(eq(credentials.id, id), eq(credentials.ownerId, user.sub)))
    .limit(1)
  if (!existing) return c.json({ error: 'Credential not found' }, 404)

  const [updated] = await db.update(credentials).set({
    ...(body.site              !== undefined && { site:              body.site }),
    ...(body.username          !== undefined && { username:          body.username }),
    ...(body.passwordEncrypted !== undefined && { passwordEncrypted: body.passwordEncrypted }),
    ...(body.url               !== undefined && { url:               body.url }),
    ...(body.category          !== undefined && { category:          body.category }),
    ...(body.notes             !== undefined && { notes:             body.notes }),
    ...(body.color             !== undefined && { color:             body.color }),
    ...(body.textColor         !== undefined && { textColor:         body.textColor }),
    ...(body.folderId          !== undefined && { folderId:          body.folderId }),
    updatedAt: new Date(),
  }).where(eq(credentials.id, id)).returning()
  return c.json(updated)
})

router.delete('/:id', async (c) => {
  const { id } = c.req.param()
  const user   = c.get('user')
  const [existing] = await db.select().from(credentials)
    .where(and(eq(credentials.id, id), eq(credentials.ownerId, user.sub)))
    .limit(1)
  if (!existing) return c.json({ error: 'Credential not found' }, 404)
  await db.delete(credentials).where(eq(credentials.id, id))
  return c.json({ message: 'Credential deleted' })
})

export default router
