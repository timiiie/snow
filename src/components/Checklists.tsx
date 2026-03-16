import { useState } from 'react'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

/* ── Types ──────────────────────────────────────────────────── */
interface ChecklistTask { id: number; text: string; checked: boolean }
interface Checklist {
  id: number
  title: string
  category: 'Onboarding' | 'Maintenance' | 'Incident' | 'Offboarding'
  isRunbook: boolean
  tasks: ChecklistTask[]
  assignee: string
  completed: boolean
  createdAt: string
}

/* ── Category colours ───────────────────────────────────────── */
const CATEGORY_COLOR: Record<string, string> = {
  Onboarding:   '#3B82F6',
  Maintenance:  '#F59E0B',
  Incident:     '#EF4444',
  Offboarding:  '#8B5CF6',
}

/* ── Seed data ──────────────────────────────────────────────── */
let nextId = 5
const SEED: Checklist[] = [
  {
    id: 1, title: 'New Staff IT Onboarding', category: 'Onboarding', isRunbook: false,
    assignee: 'Kate Morrison', completed: false, createdAt: 'Mar 10, 2026',
    tasks: [
      { id: 1, text: 'Create user account in Active Directory',  checked: true  },
      { id: 2, text: 'Assign laptop from asset register',        checked: true  },
      { id: 3, text: 'Configure email and Microsoft 365 access', checked: true  },
      { id: 4, text: 'Add to relevant Slack channels',           checked: false },
      { id: 5, text: 'Complete IT security orientation',         checked: false },
      { id: 6, text: 'Provide VPN credentials',                  checked: false },
    ],
  },
  {
    id: 2, title: 'Monthly UPS Maintenance', category: 'Maintenance', isRunbook: true,
    assignee: 'Admin', completed: false, createdAt: 'Mar 1, 2026',
    tasks: [
      { id: 1, text: 'Check battery charge level',          checked: true  },
      { id: 2, text: 'Test self-test alarm output',         checked: true  },
      { id: 3, text: 'Inspect for physical damage',         checked: false },
      { id: 4, text: 'Record runtime to battery in log',    checked: false },
      { id: 5, text: 'Update asset maintenance date',       checked: false },
    ],
  },
  {
    id: 3, title: 'Security Incident Response', category: 'Incident', isRunbook: true,
    assignee: 'Ebitimi Iyoro', completed: false, createdAt: 'Feb 20, 2026',
    tasks: [
      { id: 1, text: 'Identify and isolate affected systems', checked: false },
      { id: 2, text: 'Notify IT head and management',         checked: false },
      { id: 3, text: 'Document incident timeline',            checked: false },
      { id: 4, text: 'Change all related credentials',        checked: false },
      { id: 5, text: 'Run malware scan on all machines',      checked: false },
      { id: 6, text: 'File post-incident report',             checked: false },
    ],
  },
  {
    id: 4, title: 'Staff Offboarding Checklist', category: 'Offboarding', isRunbook: false,
    assignee: 'Admin', completed: true, createdAt: 'Feb 5, 2026',
    tasks: [
      { id: 1, text: 'Revoke all system access',                   checked: true },
      { id: 2, text: 'Recover company equipment',                  checked: true },
      { id: 3, text: 'Wipe and re-image returned devices',         checked: true },
      { id: 4, text: 'Remove from all communication channels',     checked: true },
      { id: 5, text: 'Archive user files for 30 days',             checked: true },
    ],
  },
]

const CATEGORY_FILTERS = ['All', 'Onboarding', 'Maintenance', 'Incident', 'Offboarding']
const CATEGORY_OPTIONS = ['Onboarding', 'Maintenance', 'Incident', 'Offboarding'] as const

/* ── Tiny icons ─────────────────────────────────────────────── */
function IcoSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
        stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

function IcoPlus() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

function IcoClose() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  )
}

function IcoTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IcoChevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden
      style={{ transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0 }}
    >
      <path d="M6 9l6 6 6-6" stroke="rgba(28,28,28,0.4)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

/* ── Initials helper ─────────────────────────────────────────── */
function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

/* ── Assignee avatar colours (deterministic by name) ─────────── */
const AVATAR_PALETTES: [string, string][] = [
  ['#D4B896', '#7A5C3E'], ['#B8C9D4', '#3A5A6A'], ['#C4B8D4', '#5A3A6A'],
  ['#C44B3A', '#fff'],    ['#8BA0B4', '#fff'],    ['#A8D4B0', '#2E6B3E'],
]
function avatarColors(name: string): [string, string] {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff
  return AVATAR_PALETTES[h % AVATAR_PALETTES.length]
}

/* ── Add Checklist Modal ─────────────────────────────────────── */
interface AddModalProps {
  onSave: (data: Omit<Checklist, 'id' | 'completed' | 'createdAt'>) => void
  onClose: () => void
}

function AddChecklistModal({ onSave, onClose }: AddModalProps) {
  const [title,     setTitle]     = useState('')
  const [category,  setCategory]  = useState<typeof CATEGORY_OPTIONS[number]>('Onboarding')
  const [assignee,  setAssignee]  = useState('')
  const [isRunbook, setIsRunbook] = useState(false)
  const [taskText,  setTaskText]  = useState('')

  function handleSave() {
    if (!title.trim()) return
    const lines = taskText.split('\n').map(l => l.trim()).filter(Boolean)
    const tasks: ChecklistTask[] = lines.map((text, i) => ({ id: i + 1, text, checked: false }))
    onSave({ title: title.trim(), category, assignee: assignee.trim() || 'Admin', isRunbook, tasks })
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ animation: 'modal-in 0.22s cubic-bezier(0.34,1.26,0.64,1) both' }}>

        <div className="modal-header">
          <span className="modal-title">New Checklist</span>
          <button className="modal-close" onClick={onClose}><IcoClose /></button>
        </div>

        <div className="modal-body">

          {/* Title */}
          <div className="modal-field">
            <label className="modal-label">Title *</label>
            <input
              className="modal-input"
              placeholder="e.g. Server Migration Checklist"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Category + Assignee */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Category</label>
              <select
                className="modal-input"
                value={category}
                onChange={e => setCategory(e.target.value as typeof CATEGORY_OPTIONS[number])}
                style={{ cursor: 'pointer' }}
              >
                {CATEGORY_OPTIONS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Assignee</label>
              <input
                className="modal-input"
                placeholder="e.g. Admin"
                value={assignee}
                onChange={e => setAssignee(e.target.value)}
              />
            </div>
          </div>

          {/* Runbook toggle */}
          <div className="modal-field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: 13, color: '#1c1c1c', userSelect: 'none' }}>
              <input
                type="checkbox"
                className="cb"
                checked={isRunbook}
                onChange={e => setIsRunbook(e.target.checked)}
              />
              Treat as runbook (ordered steps)
            </label>
          </div>

          {/* Tasks textarea */}
          <div className="modal-field">
            <label className="modal-label">Tasks</label>
            <textarea
              className="modal-input"
              placeholder="One task per line"
              rows={5}
              value={taskText}
              onChange={e => setTaskText(e.target.value)}
              style={{ resize: 'none', lineHeight: 1.6 }}
            />
          </div>

        </div>

        <div className="modal-footer">
          <button
            className="btn"
            style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn primary"
            onClick={handleSave}
            style={{ opacity: !title.trim() ? 0.45 : 1 }}
          >
            Create Checklist
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Checklist Card ──────────────────────────────────────────── */
interface CardProps {
  checklist: Checklist
  index: number
  canDelete: boolean
  onToggleTask: (clId: number, taskId: number) => void
  onAddTask: (clId: number, text: string) => void
  onMarkComplete: (clId: number) => void
  onDelete: (clId: number) => void
}

function ChecklistCard({ checklist, index, canDelete, onToggleTask, onAddTask, onMarkComplete, onDelete }: CardProps) {
  const [expanded,    setExpanded]    = useState(false)
  const [newTaskText, setNewTaskText] = useState('')

  const { tasks, isRunbook } = checklist
  const checkedCount = tasks.filter(t => t.checked).length
  const total        = tasks.length
  const pct          = total > 0 ? (checkedCount / total) * 100 : 0
  const catColor     = CATEGORY_COLOR[checklist.category] ?? '#888'
  const [avatarBg, avatarFg] = avatarColors(checklist.assignee)

  function handleAddTask(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return
    const text = newTaskText.trim()
    if (!text) return
    onAddTask(checklist.id, text)
    setNewTaskText('')
  }

  return (
    <div
      style={{
        background: 'white',
        borderRadius: 14,
        padding: '18px 22px',
        border: '1px solid rgba(28,28,28,0.07)',
        animation: `stat-in 0.4s ease-out ${0.2 + index * 0.06}s both`,
      }}
    >
      {/* Card header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>

        {/* LEFT: title + badges — clicking toggles expand */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', cursor: 'pointer', flex: 1, minWidth: 0 }}
          onClick={() => setExpanded(e => !e)}
        >
          <span style={{ fontSize: 14, fontWeight: 600, color: '#1c1c1c', lineHeight: 1.3 }}>
            {checklist.title}
          </span>

          {/* Category badge */}
          <span style={{
            display: 'inline-flex', alignItems: 'center',
            background: `${catColor}18`,
            color: catColor,
            borderRadius: 999,
            padding: '2px 10px',
            fontSize: 11,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}>
            {checklist.category}
          </span>

          {/* Runbook badge */}
          {isRunbook && (
            <span style={{
              display: 'inline-flex', alignItems: 'center',
              background: 'rgba(28,28,28,0.07)',
              color: 'rgba(28,28,28,0.55)',
              borderRadius: 999,
              padding: '2px 9px',
              fontSize: 11,
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}>
              Runbook
            </span>
          )}

          <IcoChevron expanded={expanded} />
        </div>

        {/* RIGHT: assignee + actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>

          {/* Assignee chip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
              background: avatarBg, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 9, fontWeight: 700,
              color: avatarFg, letterSpacing: 0.3,
            }}>
              {initials(checklist.assignee)}
            </div>
            <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.6)', whiteSpace: 'nowrap' }}>
              {checklist.assignee}
            </span>
          </div>

          {/* Mark complete / completed badge */}
          {checklist.completed ? (
            <span style={{
              display: 'inline-flex', alignItems: 'center',
              background: 'rgba(34,197,94,0.1)',
              color: '#16A34A',
              borderRadius: 999,
              padding: '3px 11px',
              fontSize: 11,
              fontWeight: 600,
            }}>
              Completed
            </span>
          ) : (
            <button
              onClick={() => onMarkComplete(checklist.id)}
              style={{
                background: 'rgba(28,28,28,0.05)',
                border: '1px solid rgba(28,28,28,0.1)',
                borderRadius: 7,
                padding: '4px 12px',
                fontSize: 12,
                color: 'rgba(28,28,28,0.65)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                transition: 'background 0.15s',
              }}
            >
              Mark Complete
            </button>
          )}
        </div>
      </div>

      {/* Progress bar row */}
      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.4)' }}>
            {checkedCount} of {total} tasks
          </span>
          <span style={{ fontSize: 11, color: 'rgba(28,28,28,0.35)' }}>{checklist.createdAt}</span>
        </div>
        <div style={{
          width: '100%', height: 4, borderRadius: 99,
          background: 'rgba(28,28,28,0.06)', overflow: 'hidden',
        }}>
          <div style={{
            width: `${pct}%`, height: '100%',
            background: catColor,
            borderRadius: 99,
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>

      {/* Expanded: task list */}
      {expanded && (
        <div style={{ marginTop: 14 }}>
          {tasks.length === 0 && (
            <div style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)', padding: '6px 0' }}>No tasks yet.</div>
          )}
          {tasks.map((task, ti) => (
            <label
              key={task.id}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '6px 0',
                borderBottom: ti < tasks.length - 1 ? '1px solid rgba(28,28,28,0.045)' : 'none',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                className="cb"
                checked={task.checked}
                onChange={() => onToggleTask(checklist.id, task.id)}
                style={{ marginTop: 2, flexShrink: 0 }}
              />
              <span style={{
                fontSize: 13,
                color: task.checked ? 'rgba(28,28,28,0.38)' : '#1c1c1c',
                textDecoration: task.checked ? 'line-through' : 'none',
                lineHeight: 1.45,
              }}>
                {isRunbook && (
                  <span style={{ fontWeight: 600, marginRight: 5, color: 'rgba(28,28,28,0.3)', fontSize: 12 }}>
                    {ti + 1}.
                  </span>
                )}
                {task.text}
              </span>
            </label>
          ))}

          {/* Card footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 10 }}>

            {/* Add task inline input */}
            <input
              type="text"
              placeholder="Add a task… (press Enter)"
              value={newTaskText}
              onChange={e => setNewTaskText(e.target.value)}
              onKeyDown={handleAddTask}
              style={{
                flex: 1,
                border: 'none',
                borderBottom: '1px solid rgba(28,28,28,0.13)',
                borderRadius: 0,
                padding: '5px 2px',
                fontSize: 12,
                color: '#1c1c1c',
                background: 'transparent',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />

            {/* Delete button */}
            {canDelete && (
              <button
                onClick={() => onDelete(checklist.id)}
                title="Delete checklist"
                style={{
                  background: 'none',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 7,
                  cursor: 'pointer',
                  padding: '5px 8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 12,
                  color: '#EF4444',
                  fontFamily: 'inherit',
                  transition: 'background 0.15s',
                  flexShrink: 0,
                }}
              >
                <IcoTrash />
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Main page ──────────────────────────────────────────────── */
interface Props { activePage: string; onNavigate: (page: string) => void }

export default function Checklists({ activePage, onNavigate }: Props) {
  const { toast, addAudit, can } = useApp()
  const [checklists, setChecklists] = useState<Checklist[]>(SEED)
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  /* ── Filter + search ── */
  const visible = checklists.filter(cl => {
    const matchCat = activeFilter === 'All' || cl.category === activeFilter
    const q = search.toLowerCase()
    return matchCat && (!q || cl.title.toLowerCase().includes(q) || cl.assignee.toLowerCase().includes(q))
  })

  /* ── CRUD handlers ── */
  function handleAdd(data: Omit<Checklist, 'id' | 'completed' | 'createdAt'>) {
    const now = new Date()
    const createdAt = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const newCl: Checklist = { id: nextId++, completed: false, createdAt, ...data }
    setChecklists(prev => [newCl, ...prev])
    setShowModal(false)
    toast('success', 'Checklist created', data.title)
    addAudit({ action: 'Created checklist', resource: data.title, resourceType: 'checklist', status: 'success' })
  }

  function handleToggleTask(clId: number, taskId: number) {
    setChecklists(prev => prev.map(cl =>
      cl.id !== clId ? cl : {
        ...cl,
        tasks: cl.tasks.map(t => t.id === taskId ? { ...t, checked: !t.checked } : t),
      }
    ))
  }

  function handleAddTask(clId: number, text: string) {
    setChecklists(prev => prev.map(cl => {
      if (cl.id !== clId) return cl
      const maxId = cl.tasks.length > 0 ? Math.max(...cl.tasks.map(t => t.id)) : 0
      return { ...cl, tasks: [...cl.tasks, { id: maxId + 1, text, checked: false }] }
    }))
  }

  function handleMarkComplete(clId: number) {
    const cl = checklists.find(c => c.id === clId)
    if (!cl) return
    setChecklists(prev => prev.map(c =>
      c.id !== clId ? c : {
        ...c,
        completed: true,
        tasks: c.tasks.map(t => ({ ...t, checked: true })),
      }
    ))
    toast('success', 'Checklist completed!', cl.title)
  }

  function handleDelete(clId: number) {
    const cl = checklists.find(c => c.id === clId)
    if (!cl) return
    setChecklists(prev => prev.filter(c => c.id !== clId))
    toast('success', 'Checklist deleted')
    addAudit({ action: 'Deleted checklist', resource: cl.title, resourceType: 'checklist', status: 'error' })
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">

        {/* Page header */}
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Checklists</h2>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)' }}>
            {checklists.length} checklist{checklists.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Category filter tabs */}
        <div className="ua-filters" style={{ animation: 'stat-in 0.4s ease-out 0.07s both' }}>
          {CATEGORY_FILTERS.map(f => (
            <button
              key={f}
              className={`ua-filter-tab${activeFilter === f ? ' ua-filter-tab--active' : ''}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Controls row */}
        <div className="controls" style={{ animation: 'stat-in 0.4s ease-out 0.13s both' }}>
          <div className="searchbox">
            <IcoSearch />
            <input
              className="searchbox-input"
              type="text"
              placeholder="Search title or assignee…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', color: 'rgba(28,28,28,0.35)' }}
              >
                <IcoClose />
              </button>
            )}
          </div>
          <div className="buttons">
            <button className="btn primary" onClick={() => setShowModal(true)}>
              <IcoPlus />
              New Checklist
            </button>
          </div>
        </div>

        {/* Card list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'stat-in 0.4s ease-out 0.18s both' }}>
          {visible.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>
              No checklists found
            </div>
          )}
          {visible.map((cl, i) => (
            <ChecklistCard
              key={cl.id}
              checklist={cl}
              index={i}
              canDelete={can('delete')}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onMarkComplete={handleMarkComplete}
              onDelete={handleDelete}
            />
          ))}
        </div>

      </main>

      {/* Add Checklist Modal */}
      {showModal && (
        <AddChecklistModal
          onSave={handleAdd}
          onClose={() => setShowModal(false)}
        />
      )}
    </PageLayout>
  )
}
