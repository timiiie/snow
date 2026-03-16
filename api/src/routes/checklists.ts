import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, asc, and, ilike } from 'drizzle-orm'
import { db } from '../db/index.js'
import { checklists, checklistTasks } from '../db/schema.js'
import { requireAuth } from '../middleware/auth.js'

const router = new Hono()
router.use('*', requireAuth)

const taskSchema = z.object({
  text:    z.string().min(1),
  checked: z.boolean().default(false),
})

const checklistBody = z.object({
  title:     z.string().min(1).max(255),
  category:  z.enum(['Onboarding', 'Maintenance', 'Incident', 'Offboarding']).default('Maintenance'),
  isRunbook: z.boolean().default(false),
  assignee:  z.string().default(''),
  completed: z.boolean().default(false),
  tasks:     z.array(taskSchema).default([]),
})

// ── Helpers ────────────────────────────────────────────────────────────────────

async function fetchFullChecklist(id: string) {
  const [checklist] = await db.select().from(checklists).where(eq(checklists.id, id)).limit(1)
  if (!checklist) return null
  const tasks = await db.select().from(checklistTasks)
    .where(eq(checklistTasks.checklistId, id))
    .orderBy(asc(checklistTasks.position))
  return { ...checklist, tasks }
}

async function upsertTasks(checklistId: string, tasks: z.infer<typeof taskSchema>[]) {
  await db.delete(checklistTasks).where(eq(checklistTasks.checklistId, checklistId))
  if (tasks.length) {
    await db.insert(checklistTasks).values(
      tasks.map((t, i) => ({ checklistId, text: t.text, checked: t.checked, position: i }))
    )
  }
}

// ── Routes ─────────────────────────────────────────────────────────────────────

router.get('/', async (c) => {
  const search   = c.req.query('q') ?? ''
  const category = c.req.query('category')

  let baseQuery = db.select({
    id:        checklists.id,
    title:     checklists.title,
    category:  checklists.category,
    isRunbook: checklists.isRunbook,
    assignee:  checklists.assignee,
    completed: checklists.completed,
    createdAt: checklists.createdAt,
    updatedAt: checklists.updatedAt,
  }).from(checklists)

  let rows
  if (search && category) {
    rows = await baseQuery.where(and(ilike(checklists.title, `%${search}%`), eq(checklists.category, category as any)))
  } else if (search) {
    rows = await baseQuery.where(ilike(checklists.title, `%${search}%`))
  } else if (category) {
    rows = await baseQuery.where(eq(checklists.category, category as any))
  } else {
    rows = await baseQuery
  }

  return c.json(rows)
})

router.get('/:id', async (c) => {
  const checklist = await fetchFullChecklist(c.req.param('id'))
  if (!checklist) return c.json({ error: 'Checklist not found' }, 404)
  return c.json(checklist)
})

router.post('/', zValidator('json', checklistBody), async (c) => {
  const body = c.req.valid('json')
  const [checklist] = await db.insert(checklists).values({
    title:     body.title,
    category:  body.category,
    isRunbook: body.isRunbook,
    assignee:  body.assignee,
    completed: body.completed,
  }).returning()
  await upsertTasks(checklist.id, body.tasks)
  const full = await fetchFullChecklist(checklist.id)
  return c.json(full, 201)
})

router.put('/:id', zValidator('json', checklistBody.partial()), async (c) => {
  const { id } = c.req.param()
  const body   = c.req.valid('json')

  const [existing] = await db.select().from(checklists).where(eq(checklists.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Checklist not found' }, 404)

  await db.update(checklists).set({
    ...(body.title     !== undefined && { title:     body.title }),
    ...(body.category  !== undefined && { category:  body.category }),
    ...(body.isRunbook !== undefined && { isRunbook: body.isRunbook }),
    ...(body.assignee  !== undefined && { assignee:  body.assignee }),
    ...(body.completed !== undefined && { completed: body.completed }),
    updatedAt: new Date(),
  }).where(eq(checklists.id, id))

  if (body.tasks !== undefined) await upsertTasks(id, body.tasks)

  const full = await fetchFullChecklist(id)
  return c.json(full)
})

router.delete('/:id', async (c) => {
  const { id } = c.req.param()
  const [existing] = await db.select().from(checklists).where(eq(checklists.id, id)).limit(1)
  if (!existing) return c.json({ error: 'Checklist not found' }, 404)
  await db.delete(checklists).where(eq(checklists.id, id))
  return c.json({ message: 'Checklist deleted' })
})

// ── PATCH /checklists/:id/tasks/:taskId — toggle a single task ─────────────────

router.patch('/:id/tasks/:taskId',
  zValidator('json', z.object({ checked: z.boolean() })),
  async (c) => {
    const { id, taskId } = c.req.param()
    const { checked }    = c.req.valid('json')

    const [task] = await db.select().from(checklistTasks)
      .where(and(eq(checklistTasks.id, taskId), eq(checklistTasks.checklistId, id)))
      .limit(1)
    if (!task) return c.json({ error: 'Task not found' }, 404)

    const [updated] = await db.update(checklistTasks)
      .set({ checked })
      .where(eq(checklistTasks.id, taskId))
      .returning()

    // Auto-complete checklist if all tasks are checked
    const allTasks = await db.select().from(checklistTasks).where(eq(checklistTasks.checklistId, id))
    const allDone  = allTasks.every(t => t.checked)
    await db.update(checklists).set({ completed: allDone, updatedAt: new Date() }).where(eq(checklists.id, id))

    return c.json(updated)
  }
)

export default router
