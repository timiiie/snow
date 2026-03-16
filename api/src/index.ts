import 'dotenv/config'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { HTTPException } from 'hono/http-exception'

import authRouter        from './routes/auth.js'
import documentsRouter   from './routes/documents.js'
import passwordsRouter   from './routes/passwords.js'
import locationsRouter   from './routes/locations.js'
import contactsRouter    from './routes/contacts.js'
import checklistsRouter  from './routes/checklists.js'
import configItemsRouter from './routes/config-items.js'
import auditLogRouter    from './routes/audit-log.js'
import usersRouter       from './routes/users.js'

const app = new Hono()

// ── Global middleware ──────────────────────────────────────────────────────────

app.use('*', logger())

app.use('*', cors({
  origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

// ── Health check ───────────────────────────────────────────────────────────────

app.get('/health', (c) => c.json({ status: 'ok', ts: new Date().toISOString() }))

// ── Routes ─────────────────────────────────────────────────────────────────────

app.route('/auth',          authRouter)
app.route('/documents',     documentsRouter)
app.route('/passwords',     passwordsRouter)
app.route('/locations',     locationsRouter)
app.route('/contacts',      contactsRouter)
app.route('/checklists',    checklistsRouter)
app.route('/config-items',  configItemsRouter)
app.route('/audit-log',     auditLogRouter)
app.route('/users',         usersRouter)

// ── Global error handler ───────────────────────────────────────────────────────

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message }, err.status)
  }
  console.error(err)
  return c.json({ error: 'Internal server error' }, 500)
})

app.notFound((c) => c.json({ error: 'Not found' }, 404))

// ── Start ──────────────────────────────────────────────────────────────────────

const port = Number(process.env.PORT ?? 3001)
console.log(`Snow API listening on http://localhost:${port}`)

export default {
  port,
  fetch: app.fetch,
}
