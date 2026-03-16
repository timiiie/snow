import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, desc, asc, and, ilike, or } from 'drizzle-orm'
import { db } from '../db/index.js'
import {
  documents, documentSections, sectionBullets, documentVersions,
} from '../db/schema.js'
import { requireAuth, type JWTPayload } from '../middleware/auth.js'

const router = new Hono<{ Variables: { user: JWTPayload } }>()
router.use('*', requireAuth)

const bulletSchema = z.object({
  bold: z.string().optional(),
  rest: z.string(),
})

const sectionSchema = z.object({
  heading: z.string().min(1),
  bullets: z.array(bulletSchema),
})

const docBody = z.object({
  title:    z.string().min(1).max(255),
  status:   z.enum(['Published', 'Draft', 'Awaiting Approval']).default('Draft'),
  icon:     z.enum(['layers', 'book']).default('layers'),
  category: z.string().default('General'),
  overview: z.string().default(''),
  sections: z.array(sectionSchema).default([]),
})

// ── Helpers ───────────────────────────────────────────────────────────────────

async function fetchFullDoc(id: string) {
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1)
  if (!doc) return null

  const sects = await db.select()
    .from(documentSections)
    .where(eq(documentSections.documentId, id))
    .orderBy(asc(documentSections.position))

  const sectIds = sects.map(s => s.id)
  const bullets = sectIds.length
    ? await db.select().from(sectionBullets)
        .where(sectIds.length === 1
          ? eq(sectionBullets.sectionId, sectIds[0])
          : or(...sectIds.map(sid => eq(sectionBullets.sectionId, sid)))
        )
        .orderBy(asc(sectionBullets.position))
    : []

  const versions = await db.select()
    .from(documentVersions)
    .where(eq(documentVersions.documentId, id))
    .orderBy(desc(documentVersions.createdAt))

  return {
    ...doc,
    sections: sects.map(s => ({
      id:      s.id,
      heading: s.heading,
      bullets: bullets.filter(b => b.sectionId === s.id).map(b => ({
        id:   b.id,
        bold: b.bold ?? undefined,
        rest: b.rest,
      })),
    })),
    versions,
  }
}

async function upsertSections(docId: string, sections: z.infer<typeof sectionSchema>[]) {
  // Delete existing sections (cascades to bullets)
  await db.delete(documentSections).where(eq(documentSections.documentId, docId))

  for (let i = 0; i < sections.length; i++) {
    const s = sections[i]
    const [sect] = await db.insert(documentSections)
      .values({ documentId: docId, heading: s.heading, position: i })
      .returning()

    if (s.bullets.length) {
      await db.insert(sectionBullets).values(
        s.bullets.map((b, j) => ({
          sectionId: sect.id,
          bold:      b.bold ?? null,
          rest:      b.rest,
          position:  j,
        }))
      )
    }
  }
}

// ── GET /documents ─────────────────────────────────────────────────────────────
router.get('/', async (c) => {
  const search   = c.req.query('q') ?? ''
  const category = c.req.query('category')
  const status   = c.req.query('status')
  const sortBy   = c.req.query('sort') ?? 'updatedAt'
  const dir      = c.req.query('dir') === 'asc' ? 'asc' : 'desc'

  const conditions = []
  if (search)   conditions.push(or(ilike(documents.title, `%${search}%`), ilike(documents.category, `%${search}%`)))
  if (category) conditions.push(eq(documents.category, category))
  if (status)   conditions.push(eq(documents.status, status as any))

  const query = db.select({
    id:        documents.id,
    title:     documents.title,
    authorId:  documents.authorId,
    status:    documents.status,
    icon:      documents.icon,
    category:  documents.category,
    overview:  documents.overview,
    createdAt: documents.createdAt,
    updatedAt: documents.updatedAt,
  }).from(documents)

  const rows = conditions.length
    ? await query.where(and(...conditions))
    : await query

  return c.json(rows)
})

// ── GET /documents/:id ─────────────────────────────────────────────────────────
router.get('/:id', async (c) => {
  const doc = await fetchFullDoc(c.req.param('id'))
  if (!doc) return c.json({ error: 'Document not found' }, 404)
  return c.json(doc)
})

// ── POST /documents ────────────────────────────────────────────────────────────
router.post('/', zValidator('json', docBody), async (c) => {
  const user = c.get('user')
  const body = c.req.valid('json')

  const [doc] = await db.insert(documents).values({
    title:    body.title,
    authorId: user.sub,
    status:   body.status,
    icon:     body.icon,
    category: body.category,
    overview: body.overview,
  }).returning()

  await upsertSections(doc.id, body.sections)
  const full = await fetchFullDoc(doc.id)
  return c.json(full, 201)
})

// ── PUT /documents/:id ─────────────────────────────────────────────────────────
router.put('/:id', zValidator('json', docBody.partial()), async (c) => {
  const { id } = c.req.param()
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(documents).where(eq(documents.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Document not found' }, 404)

  await db.update(documents).set({
    ...(body.title    !== undefined && { title:    body.title }),
    ...(body.status   !== undefined && { status:   body.status }),
    ...(body.icon     !== undefined && { icon:     body.icon }),
    ...(body.category !== undefined && { category: body.category }),
    ...(body.overview !== undefined && { overview: body.overview }),
    updatedAt: new Date(),
  }).where(eq(documents.id, id))

  if (body.sections !== undefined) await upsertSections(id, body.sections)

  const full = await fetchFullDoc(id)
  return c.json(full)
})

// ── DELETE /documents/:id ──────────────────────────────────────────────────────
router.delete('/:id', async (c) => {
  const { id } = c.req.param()
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1)
  if (!doc) return c.json({ error: 'Document not found' }, 404)
  await db.delete(documents).where(eq(documents.id, id))
  return c.json({ message: 'Document deleted' })
})

// ── GET /documents/:id/versions ────────────────────────────────────────────────
router.get('/:id/versions', async (c) => {
  const { id } = c.req.param()
  const versions = await db.select()
    .from(documentVersions)
    .where(eq(documentVersions.documentId, id))
    .orderBy(desc(documentVersions.createdAt))
  return c.json(versions)
})

// ── POST /documents/:id/versions ───────────────────────────────────────────────
router.post('/:id/versions',
  zValidator('json', z.object({ summary: z.string().min(1) })),
  async (c) => {
    const user = c.get('user')
    const { id } = c.req.param()
    const { summary } = c.req.valid('json')

    const doc = await fetchFullDoc(id)
    if (!doc) return c.json({ error: 'Document not found' }, 404)

    const [version] = await db.insert(documentVersions).values({
      documentId: id,
      summary,
      author:   user.name,
      snapshot: {
        overview: doc.overview,
        sections: doc.sections.map(s => ({
          heading: s.heading,
          bullets: s.bullets,
        })),
      },
    }).returning()

    return c.json(version, 201)
  }
)

// ── POST /documents/:id/restore/:versionId ─────────────────────────────────────
router.post('/:id/restore/:versionId', async (c) => {
  const { id, versionId } = c.req.param()

  const [version] = await db.select()
    .from(documentVersions)
    .where(and(eq(documentVersions.id, versionId), eq(documentVersions.documentId, id)))
    .limit(1)

  if (!version) return c.json({ error: 'Version not found' }, 404)

  await db.update(documents).set({
    overview:  version.snapshot.overview,
    updatedAt: new Date(),
  }).where(eq(documents.id, id))

  await upsertSections(id, version.snapshot.sections)

  const full = await fetchFullDoc(id)
  return c.json(full)
})

export default router
