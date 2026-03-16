import {
  pgTable, pgEnum,
  uuid, text, boolean, integer, timestamp, jsonb, index, foreignKey,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── Enums ────────────────────────────────────────────────────────────────────

export const roleEnum = pgEnum('role', [
  'Administrator', 'Manager', 'Editor', 'Creator', 'Viewer', 'Restricted Viewer',
])

export const docStatusEnum = pgEnum('doc_status', [
  'Published', 'Draft', 'Awaiting Approval',
])

export const docIconEnum = pgEnum('doc_icon', ['layers', 'book'])

export const userStatusEnum = pgEnum('user_status', [
  'Approved', 'Pending', 'Rejected', 'In Progress', 'Complete',
])

export const ciTypeEnum = pgEnum('ci_type', [
  'Server', 'Workstation', 'Network Device', 'Printer',
  'Access Point', 'Switch', 'Firewall', 'Other',
])

export const ciStatusEnum = pgEnum('ci_status', [
  'Active', 'Inactive', 'Decommissioned',
])

export const checklistCategoryEnum = pgEnum('checklist_category', [
  'Onboarding', 'Maintenance', 'Incident', 'Offboarding',
])

export const resourceTypeEnum = pgEnum('resource_type', [
  'document', 'asset', 'user', 'password', 'settings', 'system',
  'checklist', 'location', 'contact',
])

export const auditStatusEnum = pgEnum('audit_status', [
  'success', 'warning', 'error',
])

export const credCategoryEnum = pgEnum('cred_category', [
  'Development', 'Infrastructure', 'Design', 'Productivity',
  'Communication', 'Finance', 'Social', 'Personal', 'Other',
])

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id:           uuid('id').primaryKey().defaultRandom(),
  name:         text('name').notNull(),
  email:        text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role:         roleEnum('role').notNull().default('Viewer'),
  avatarBg:     text('avatar_bg').notNull().default('#EBF5FF'),
  avatarColor:  text('avatar_color').notNull().default('#2563EB'),
  status:       userStatusEnum('status').notNull().default('Pending'),
  department:   text('department'),
  createdAt:    timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:    timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('users_email_idx').on(t.email),
])

// ─── Documents ────────────────────────────────────────────────────────────────

export const documents = pgTable('documents', {
  id:        uuid('id').primaryKey().defaultRandom(),
  title:     text('title').notNull(),
  authorId:  uuid('author_id').notNull().references(() => users.id, { onDelete: 'set null' }),
  status:    docStatusEnum('status').notNull().default('Draft'),
  icon:      docIconEnum('icon').notNull().default('layers'),
  category:  text('category').notNull().default('General'),
  overview:  text('overview').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('docs_author_idx').on(t.authorId),
  index('docs_status_idx').on(t.status),
  index('docs_category_idx').on(t.category),
])

export const documentSections = pgTable('document_sections', {
  id:         uuid('id').primaryKey().defaultRandom(),
  documentId: uuid('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  heading:    text('heading').notNull(),
  position:   integer('position').notNull().default(0),
}, t => [
  index('sections_doc_idx').on(t.documentId),
])

export const sectionBullets = pgTable('section_bullets', {
  id:        uuid('id').primaryKey().defaultRandom(),
  sectionId: uuid('section_id').notNull().references(() => documentSections.id, { onDelete: 'cascade' }),
  bold:      text('bold'),
  rest:      text('rest').notNull(),
  position:  integer('position').notNull().default(0),
}, t => [
  index('bullets_section_idx').on(t.sectionId),
])

export const documentVersions = pgTable('document_versions', {
  id:         uuid('id').primaryKey().defaultRandom(),
  documentId: uuid('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  summary:    text('summary').notNull(),
  author:     text('author').notNull(),
  snapshot:   jsonb('snapshot').notNull().$type<{
    overview: string
    sections: { heading: string; bullets: { bold?: string; rest: string }[] }[]
  }>(),
  createdAt:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('versions_doc_idx').on(t.documentId),
])

// ─── Credentials (Passwords) ──────────────────────────────────────────────────

export const credentialFolders = pgTable('credential_folders', {
  id:        uuid('id').primaryKey().defaultRandom(),
  name:      text('name').notNull(),
  color:     text('color').notNull().default('#95A4FC'),
  ownerId:   uuid('owner_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const credentials = pgTable('credentials', {
  id:                uuid('id').primaryKey().defaultRandom(),
  site:              text('site').notNull(),
  username:          text('username').notNull(),
  passwordEncrypted: text('password_encrypted').notNull(),
  url:               text('url').notNull().default(''),
  category:          credCategoryEnum('category').notNull().default('Other'),
  notes:             text('notes').notNull().default(''),
  color:             text('color').notNull().default('#F0F9FF'),
  textColor:         text('text_color').notNull().default('#0284C7'),
  folderId:          uuid('folder_id').references(() => credentialFolders.id, { onDelete: 'set null' }),
  ownerId:           uuid('owner_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt:         timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:         timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('creds_folder_idx').on(t.folderId),
  index('creds_owner_idx').on(t.ownerId),
])

// ─── Locations ────────────────────────────────────────────────────────────────

export const locations = pgTable('locations', {
  id:          uuid('id').primaryKey().defaultRandom(),
  name:        text('name').notNull(),
  building:    text('building').notNull().default(''),
  address:     text('address').notNull().default(''),
  floor:       text('floor').notNull().default(''),
  description: text('description').notNull().default(''),
  mapUrl:      text('map_url').notNull().default(''),
  createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// ─── Contacts ─────────────────────────────────────────────────────────────────

export const contacts = pgTable('contacts', {
  id:          uuid('id').primaryKey().defaultRandom(),
  name:        text('name').notNull(),
  email:       text('email').notNull().default(''),
  phone:       text('phone').notNull().default(''),
  department:  text('department').notNull().default(''),
  title:       text('title').notNull().default(''),
  avatarBg:    text('avatar_bg').notNull().default('#EBF5FF'),
  avatarColor: text('avatar_color').notNull().default('#2563EB'),
  createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// ─── Checklists ───────────────────────────────────────────────────────────────

export const checklists = pgTable('checklists', {
  id:        uuid('id').primaryKey().defaultRandom(),
  title:     text('title').notNull(),
  category:  checklistCategoryEnum('category').notNull().default('Maintenance'),
  isRunbook: boolean('is_runbook').notNull().default(false),
  assignee:  text('assignee').notNull().default(''),
  completed: boolean('completed').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('checklists_category_idx').on(t.category),
])

export const checklistTasks = pgTable('checklist_tasks', {
  id:          uuid('id').primaryKey().defaultRandom(),
  checklistId: uuid('checklist_id').notNull().references(() => checklists.id, { onDelete: 'cascade' }),
  text:        text('text').notNull(),
  checked:     boolean('checked').notNull().default(false),
  position:    integer('position').notNull().default(0),
}, t => [
  index('tasks_checklist_idx').on(t.checklistId),
])

// ─── Configuration Items ──────────────────────────────────────────────────────

export const configurationItems = pgTable('configuration_items', {
  id:         uuid('id').primaryKey().defaultRandom(),
  name:       text('name').notNull(),
  type:       ciTypeEnum('type').notNull().default('Other'),
  ip:         text('ip').notNull().default(''),
  serial:     text('serial').notNull().default(''),
  os:         text('os').notNull().default(''),
  vendor:     text('vendor').notNull().default(''),
  locationId: uuid('location_id').references(() => locations.id, { onDelete: 'set null' }),
  status:     ciStatusEnum('status').notNull().default('Active'),
  notes:      text('notes').notNull().default(''),
  createdAt:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('ci_status_idx').on(t.status),
  index('ci_type_idx').on(t.type),
])

// ─── Audit Log ────────────────────────────────────────────────────────────────

export const auditLog = pgTable('audit_log', {
  id:           uuid('id').primaryKey().defaultRandom(),
  action:       text('action').notNull(),
  resource:     text('resource').notNull(),
  resourceType: resourceTypeEnum('resource_type').notNull(),
  userId:       uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  userLabel:    text('user_label').notNull(),
  status:       auditStatusEnum('status').notNull().default('success'),
  createdAt:    timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index('audit_user_idx').on(t.userId),
  index('audit_type_idx').on(t.resourceType),
  index('audit_created_idx').on(t.createdAt),
])

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  documents:         many(documents),
  credentials:       many(credentials),
  credentialFolders: many(credentialFolders),
  auditEntries:      many(auditLog),
}))

export const documentsRelations = relations(documents, ({ one, many }) => ({
  author:   one(users, { fields: [documents.authorId], references: [users.id] }),
  sections: many(documentSections),
  versions: many(documentVersions),
}))

export const documentSectionsRelations = relations(documentSections, ({ one, many }) => ({
  document: one(documents, { fields: [documentSections.documentId], references: [documents.id] }),
  bullets:  many(sectionBullets),
}))

export const sectionBulletsRelations = relations(sectionBullets, ({ one }) => ({
  section: one(documentSections, { fields: [sectionBullets.sectionId], references: [documentSections.id] }),
}))

export const documentVersionsRelations = relations(documentVersions, ({ one }) => ({
  document: one(documents, { fields: [documentVersions.documentId], references: [documents.id] }),
}))

export const credentialFoldersRelations = relations(credentialFolders, ({ one, many }) => ({
  owner:       one(users, { fields: [credentialFolders.ownerId], references: [users.id] }),
  credentials: many(credentials),
}))

export const credentialsRelations = relations(credentials, ({ one }) => ({
  folder: one(credentialFolders, { fields: [credentials.folderId], references: [credentialFolders.id] }),
  owner:  one(users, { fields: [credentials.ownerId], references: [users.id] }),
}))

export const checklistsRelations = relations(checklists, ({ many }) => ({
  tasks: many(checklistTasks),
}))

export const checklistTasksRelations = relations(checklistTasks, ({ one }) => ({
  checklist: one(checklists, { fields: [checklistTasks.checklistId], references: [checklists.id] }),
}))

export const configurationItemsRelations = relations(configurationItems, ({ one }) => ({
  location: one(locations, { fields: [configurationItems.locationId], references: [locations.id] }),
}))

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  user: one(users, { fields: [auditLog.userId], references: [users.id] }),
}))
