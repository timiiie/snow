import { useState, useRef, useEffect } from 'react'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

function pwStrength(pw: string): { label: string; color: string; pct: number } {
  if (!pw) return { label: '', color: 'transparent', pct: 0 }
  let s = 0
  if (pw.length >= 8)           s++
  if (pw.length >= 14)          s++
  if (/[A-Z]/.test(pw))        s++
  if (/[a-z]/.test(pw))        s++
  if (/\d/.test(pw))            s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  if (s <= 2) return { label: 'Weak',   color: '#EF4444', pct: 25 }
  if (s <= 4) return { label: 'Fair',   color: '#F59E0B', pct: 58 }
  if (s === 5) return { label: 'Good',  color: '#3B82F6', pct: 80 }
  return              { label: 'Strong', color: '#22C55E', pct: 100 }
}

const PAGE_SIZE = 5

/* ─── Types ─────────────────────────────────────────────── */
interface PasswordFolder {
  id: number
  name: string
  color: string
}

interface Credential {
  id: number
  site: string
  username: string
  password: string
  url: string
  category: string
  notes: string
  updatedAt: string
  color: string
  textColor: string
  folderId?: number
}

/* ─── Seed data ──────────────────────────────────────────── */
let nextFolderId = 5
const SEED_FOLDERS: PasswordFolder[] = [
  { id: 1, name: 'Work',          color: '#95A4FC' },
  { id: 2, name: 'Infrastructure', color: '#7DBBFF' },
  { id: 3, name: 'Design & Tools', color: '#BAEDBD' },
  { id: 4, name: 'Personal',       color: '#F4C8A0' },
]

let nextId = 9
const COLORS: [string, string][] = [
  ['#D4B896','#7A5C3E'],['#B8C9D4','#3A5A6A'],['#C4B8D4','#5A3A6A'],
  ['#C44B3A','#fff'],['#8BA0B4','#fff'],['#A8D4B0','#2E6B3E'],
  ['#F4C8A0','#7A4A1E'],['#BCC4E8','#2A3A7A'],
]
const pick = (i: number) => COLORS[i % COLORS.length]

const SEED: Credential[] = [
  { id:1, site:'GitHub',           username:'kate.morrison@ch...',  password:'Gh@3k!xP9mQ#', url:'github.com',            category:'Development',   notes:'Main org account',       updatedAt:'Just now',       color:pick(0)[0], textColor:pick(0)[1], folderId:1 },
  { id:2, site:'AWS Console',      username:'admin@charterhouse',   password:'Aws$R7vL!nK2@', url:'console.aws.amazon.com',category:'Infrastructure', notes:'Prod environment',       updatedAt:'2 hours ago',    color:pick(1)[0], textColor:pick(1)[1], folderId:2 },
  { id:3, site:'Figma',            username:'design@charter...',    password:'Fig#mA8pZq!X',  url:'figma.com',             category:'Design',        notes:'Team workspace',         updatedAt:'Yesterday',      color:pick(2)[0], textColor:pick(2)[1], folderId:3 },
  { id:4, site:'Notion',           username:'team@charterhouse',    password:'No7!tionX#2kR', url:'notion.so',             category:'Productivity',  notes:'Company wiki',           updatedAt:'Feb 10, 2025',   color:pick(3)[0], textColor:pick(3)[1], folderId:1 },
  { id:5, site:'Slack',            username:'ops@charterhouse',     password:'Sl@ck9!mPz#Xv', url:'slack.com',             category:'Communication', notes:'',                       updatedAt:'Feb 8, 2025',    color:pick(4)[0], textColor:pick(4)[1], folderId:1 },
  { id:6, site:'Cloudflare',       username:'infra@charter...',     password:'Cl0ud!F1ar#X9', url:'cloudflare.com',        category:'Infrastructure', notes:'DNS + CDN',             updatedAt:'Feb 2, 2025',    color:pick(5)[0], textColor:pick(5)[1], folderId:2 },
  { id:7, site:'Linear',           username:'dev@charterhouse',     password:'L!near2k25#mP', url:'linear.app',            category:'Development',   notes:'Bug tracking',           updatedAt:'Jan 28, 2025',   color:pick(6)[0], textColor:pick(6)[1], folderId:3 },
  { id:8, site:'Google Workspace', username:'admin@charter...',     password:'Gw0rk!Space#9', url:'workspace.google.com',  category:'Productivity',  notes:'Admin account',          updatedAt:'Jan 15, 2025',   color:pick(7)[0], textColor:pick(7)[1], folderId:4 },
]

const CATEGORIES = ['All', 'Development', 'Infrastructure', 'Design', 'Productivity', 'Communication', 'Finance', 'Social', 'Personal', 'Other']
const FORM_CATEGORIES = CATEGORIES.slice(1)

const emptyForm = () => ({ site:'', username:'', password:'', url:'', category:'Development', notes:'' })

/* ─── Tiny icons ─────────────────────────────────────────── */
function IcoSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
        stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}
function IcoEye({ off }: { off?: boolean }) {
  return off ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="rgba(28,28,28,0.4)" strokeWidth="1.6" strokeLinecap="round"/>
      <line x1="1" y1="1" x2="23" y2="23" stroke="rgba(28,28,28,0.4)" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M2 12C2 12 5 5 12 5s10 7 10 7-3 7-10 7S2 12 2 12Z" stroke="rgba(28,28,28,0.4)" strokeWidth="1.6" strokeLinecap="round"/>
      <circle cx="12" cy="12" r="3" stroke="rgba(28,28,28,0.4)" strokeWidth="1.6"/>
    </svg>
  )
}
function IcoCopy() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0, opacity: 0.4 }}>
      <rect x="9" y="9" width="13" height="13" rx="2" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round"/>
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
function IcoPlus() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}
function IcoDots() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="5"  cy="12" r="1.5" fill="#1C1C1C"/>
      <circle cx="12" cy="12" r="1.5" fill="#1C1C1C"/>
      <circle cx="19" cy="12" r="1.5" fill="#1C1C1C"/>
    </svg>
  )
}
function IcoShuffle() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

/* ─── Row context menu ───────────────────────────────────── */
function RowMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button className="row-menu-btn" onClick={() => setOpen(o => !o)}>
        <IcoDots />
      </button>
      {open && (
        <div className="row-menu-dropdown">
          <button className="row-menu-item" onClick={() => { setOpen(false); onEdit() }}>Edit</button>
          <div className="row-menu-divider" />
          <button className="row-menu-item row-menu-item--danger" onClick={() => { setOpen(false); onDelete() }}>Delete</button>
        </div>
      )}
    </div>
  )
}

/* ─── Generate random password ───────────────────────────── */
function genPassword(len = 16) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*'
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

/* ─── Credential modal (create / edit) ───────────────────── */
interface ModalProps {
  initial?: Credential | null
  folders: PasswordFolder[]
  defaultFolderId?: number | null
  onSave: (data: Omit<Credential, 'id' | 'updatedAt' | 'color' | 'textColor'>) => void
  onClose: () => void
}
function CredentialModal({ initial, folders, defaultFolderId, onSave, onClose }: ModalProps) {
  const [form, setForm] = useState(initial
    ? { site: initial.site, username: initial.username, password: initial.password, url: initial.url, category: initial.category, notes: initial.notes, folderId: initial.folderId }
    : { ...emptyForm(), folderId: defaultFolderId ?? undefined }
  )
  const [showPw, setShowPw] = useState(false)

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  function handleSave() {
    if (!form.site.trim() || !form.username.trim() || !form.password.trim()) return
    onSave({ ...form, folderId: form.folderId })
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ animation: 'modal-in 0.22s cubic-bezier(0.34,1.26,0.64,1) both' }}>
        <div className="modal-header">
          <span className="modal-title">{initial ? 'Edit credential' : 'New credential'}</span>
          <button className="modal-close" onClick={onClose}><IcoClose /></button>
        </div>

        <div className="modal-body">
          {/* Site + Category */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Platform / Site *</label>
              <input className="modal-input" placeholder="e.g. GitHub" value={form.site} onChange={e => set('site', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Category</label>
              <select className="modal-input" value={form.category} onChange={e => set('category', e.target.value)}
                style={{ cursor: 'pointer' }}>
                {FORM_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Username */}
          <div className="modal-field">
            <label className="modal-label">Username / Email *</label>
            <input className="modal-input" placeholder="username or email" value={form.username} onChange={e => set('username', e.target.value)} />
          </div>

          {/* Password */}
          <div className="modal-field">
            <label className="modal-label">Password *</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input
                  className="modal-input"
                  type={showPw ? 'text' : 'password'}
                  placeholder="password"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  style={{ paddingRight: 36 }}
                />
                {/* strength meter */}
                {(() => { const st = pwStrength(form.password); return form.password ? (
                  <>
                    <div className="pw-strength-bar">
                      <div className="pw-strength-fill" style={{ width: `${st.pct}%`, background: st.color }} />
                    </div>
                    <div className="pw-strength-label" style={{ color: st.color }}>{st.label}</div>
                  </>
                ) : null })()}
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
                >
                  <IcoEye off={showPw} />
                </button>
              </div>
              <button
                type="button"
                title="Generate strong password"
                onClick={() => { set('password', genPassword()); setShowPw(true) }}
                style={{ background: 'rgba(28,28,28,0.06)', border: 'none', borderRadius: 8, cursor: 'pointer', padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'rgba(28,28,28,0.6)', whiteSpace: 'nowrap', fontFamily: 'inherit' }}
              >
                <IcoShuffle /> Generate
              </button>
            </div>
          </div>

          {/* URL */}
          <div className="modal-field">
            <label className="modal-label">Website URL</label>
            <input className="modal-input" placeholder="e.g. github.com" value={form.url} onChange={e => set('url', e.target.value)} />
          </div>

          {/* Notes + Folder */}
          <div className="modal-row">
            <div className="modal-field" style={{ flex: 2 }}>
              <label className="modal-label">Notes</label>
              <textarea
                className="modal-input"
                placeholder="Any additional info..."
                rows={2}
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                style={{ resize: 'none', lineHeight: 1.5 }}
              />
            </div>
            <div className="modal-field">
              <label className="modal-label">Folder</label>
              <select
                className="modal-input"
                value={form.folderId ?? ''}
                onChange={e => setForm(f => ({ ...f, folderId: e.target.value ? Number(e.target.value) : undefined }))}
                style={{ cursor: 'pointer' }}
              >
                <option value="">No folder</option>
                {folders.map(fo => <option key={fo.id} value={fo.id}>{fo.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }} onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn primary"
            onClick={handleSave}
            style={{ opacity: (!form.site || !form.username || !form.password) ? 0.45 : 1 }}
          >
            {initial ? 'Save changes' : 'Add credential'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Main page ──────────────────────────────────────────── */
interface Props { activePage: string; onNavigate: (page: string) => void }

export default function Passwords({ activePage, onNavigate }: Props) {
  const { toast, addAudit } = useApp()
  const [creds, setCreds]     = useState<Credential[]>(SEED)
  const [folders, setFolders] = useState<PasswordFolder[]>(SEED_FOLDERS)
  const [activeFolder, setActiveFolder] = useState<number | null>(null)
  const [newFolderName, setNewFolderName] = useState('')
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [search, setSearch]   = useState('')
  const [activeTab, setActiveTab] = useState('All')
  const [checked, setChecked] = useState<Set<number>>(new Set())
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [copied, setCopied]   = useState<number | null>(null)
  const [modal, setModal]     = useState<null | 'create' | Credential>(null)
  const [page, setPage]       = useState(1)

  const FOLDER_COLORS = ['#95A4FC','#7DBBFF','#BAEDBD','#71DD8C','#F4C8A0','#EB999A','#B1E3FF']

  function addFolder() {
    const name = newFolderName.trim()
    if (!name) return
    setFolders(prev => [...prev, { id: nextFolderId++, name, color: FOLDER_COLORS[folders.length % FOLDER_COLORS.length] }])
    setNewFolderName('')
    setShowNewFolder(false)
  }

  /* filter */
  const filtered = creds.filter(c => {
    const matchFolder = activeFolder === null || c.folderId === activeFolder
    const matchCat = activeTab === 'All' || c.category === activeTab
    const q = search.toLowerCase()
    return matchFolder && matchCat && (!q || c.site.toLowerCase().includes(q) || c.username.toLowerCase().includes(q) || c.url.toLowerCase().includes(q))
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const paged      = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  /* checkbox */
  const allChecked = paged.length > 0 && paged.every(c => checked.has(c.id))
  const anyChecked = checked.size > 0
  function toggleAll() {
    if (allChecked) setChecked(new Set())
    else setChecked(new Set(paged.map(c => c.id)))
  }
  function toggleOne(id: number) {
    setChecked(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  /* reveal */
  function toggleReveal(id: number) {
    setRevealed(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  /* copy */
  function copyPw(id: number, pw: string) {
    navigator.clipboard.writeText(pw).catch(() => {})
    setCopied(id)
    setTimeout(() => setCopied(c => c === id ? null : c), 1800)
    toast('success', 'Password copied to clipboard')
  }

  /* CRUD */
  function handleSave(data: Omit<Credential, 'id' | 'updatedAt' | 'color' | 'textColor'>) {
    const isEdit = modal !== 'create' && modal !== null
    if (!isEdit) {
      const idx = creds.length
      const [color, textColor] = pick(idx)
      setCreds(prev => [{ id: nextId++, ...data, updatedAt: 'Just now', color, textColor }, ...prev])
      addAudit({ action: 'Added credential', resource: data.site, resourceType: 'password', status: 'success' })
      toast('success', 'Credential saved', `${data.site} has been added.`)
    } else if (modal && typeof modal === 'object') {
      setCreds(prev => prev.map(c => c.id === modal.id ? { ...c, ...data, updatedAt: 'Just now' } : c))
      addAudit({ action: 'Updated credential', resource: data.site, resourceType: 'password', status: 'success' })
      toast('success', 'Credential updated', `${data.site} has been saved.`)
    }
    setModal(null)
  }
  function handleDelete(id: number) {
    const cred = creds.find(c => c.id === id)
    setCreds(prev => prev.filter(c => c.id !== id))
    setChecked(prev => { const n = new Set(prev); n.delete(id); return n })
    addAudit({ action: 'Deleted credential', resource: cred?.site ?? 'Unknown', resourceType: 'password', status: 'error' })
    toast('success', 'Credential deleted')
  }
  function handleBulkDelete() {
    const count = checked.size
    setCreds(prev => prev.filter(c => !checked.has(c.id)))
    setChecked(new Set())
    toast('success', `${count} credential${count !== 1 ? 's' : ''} deleted`)
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">

        {/* Page header */}
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Passwords</h2>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)' }}>{creds.length} credential{creds.length !== 1 ? 's' : ''} stored</span>
        </div>

        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>

          {/* Folder sidebar */}
          <div style={{ width: 176, flexShrink: 0, background: '#F9F9FA', borderRadius: 14, padding: '14px 10px', animation: 'stat-in 0.4s ease-out 0.05s both' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.4)', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8, paddingLeft: 6 }}>Folders</div>
            <button
              onClick={() => setActiveFolder(null)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                background: activeFolder === null ? 'rgba(28,28,28,0.08)' : 'transparent',
                border: 'none', borderRadius: 8, padding: '7px 8px', cursor: 'pointer',
                fontSize: 13, color: '#1c1c1c', fontFamily: 'inherit', fontWeight: activeFolder === null ? 600 : 400,
                textAlign: 'left',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              All Credentials
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'rgba(28,28,28,0.4)' }}>{creds.length}</span>
            </button>
            {folders.map(folder => {
              const count = creds.filter(c => c.folderId === folder.id).length
              return (
                <button
                  key={folder.id}
                  onClick={() => setActiveFolder(folder.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                    background: activeFolder === folder.id ? 'rgba(28,28,28,0.08)' : 'transparent',
                    border: 'none', borderRadius: 8, padding: '7px 8px', cursor: 'pointer',
                    fontSize: 13, color: '#1c1c1c', fontFamily: 'inherit', fontWeight: activeFolder === folder.id ? 600 : 400,
                    textAlign: 'left',
                  }}
                >
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: folder.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{folder.name}</span>
                  <span style={{ fontSize: 11, color: 'rgba(28,28,28,0.4)' }}>{count}</span>
                </button>
              )
            })}

            <div style={{ height: 1, background: 'rgba(28,28,28,0.07)', margin: '8px 0' }} />

            {showNewFolder ? (
              <div style={{ padding: '4px 4px' }}>
                <input
                  autoFocus
                  placeholder="Folder name"
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') addFolder(); if (e.key === 'Escape') setShowNewFolder(false) }}
                  style={{ width: '100%', border: '1px solid rgba(28,28,28,0.15)', borderRadius: 7, padding: '6px 8px', fontSize: 12, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}
                />
                <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                  <button onClick={addFolder} style={{ flex: 1, background: '#1c1c1c', color: 'white', border: 'none', borderRadius: 6, padding: '5px 0', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>Add</button>
                  <button onClick={() => { setShowNewFolder(false); setNewFolderName('') }} style={{ flex: 1, background: 'transparent', color: 'rgba(28,28,28,0.5)', border: '1px solid rgba(28,28,28,0.1)', borderRadius: 6, padding: '5px 0', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowNewFolder(true)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', background: 'transparent', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', fontSize: 12, color: 'rgba(28,28,28,0.45)', fontFamily: 'inherit' }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                New folder
              </button>
            )}
          </div>

          {/* Main content */}
          <div style={{ flex: 1, minWidth: 0 }}>

        {/* Category filter tabs */}
        <div className="ua-filters" style={{ animation: 'stat-in 0.4s ease-out 0.07s both' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`ua-filter-tab${activeTab === cat ? ' ua-filter-tab--active' : ''}`}
              onClick={() => setActiveTab(cat)}
            >
              {cat}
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
              placeholder="Search site, username or URL…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', color: 'rgba(28,28,28,0.35)' }}>
                <IcoClose />
              </button>
            )}
          </div>
          <div className="buttons">
            {anyChecked ? (
              <button className="btn btn-danger" onClick={handleBulkDelete}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <polyline points="3 6 5 6 21 6" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                  <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
                Delete {checked.size > 1 ? `(${checked.size})` : ''}
              </button>
            ) : (
              <button className="btn primary" onClick={() => setModal('create')}>
                <IcoPlus />
                Add Credential
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div style={{ animation: 'stat-in 0.4s ease-out 0.18s both' }}>

          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>
                  <input className="cb" type="checkbox" checked={allChecked} onChange={toggleAll} />
                </th>
                <th>Platform</th>
                <th>Username</th>
                <th>Password</th>
                <th>URL</th>
                <th>Category</th>
                <th>Last updated</th>
                <th style={{ width: 40 }} />
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>
                    No credentials found
                  </td>
                </tr>
              )}
              {paged.map((c, i) => {
                const isRevealed = revealed.has(c.id)
                const isCopied   = copied === c.id
                return (
                  <tr
                    key={c.id}
                    className={checked.has(c.id) ? 'row-selected' : ''}
                    style={{ animation: `row-in 0.45s ease-out ${0.2 + i * 0.04}s both` }}
                  >
                    {/* Checkbox */}
                    <td onClick={e => e.stopPropagation()}>
                      <input className="cb" type="checkbox" checked={checked.has(c.id)} onChange={() => toggleOne(c.id)} />
                    </td>

                    {/* Site */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                          background: c.color, display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: 12, fontWeight: 600, color: c.textColor,
                        }}>
                          {c.site[0]}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, color: '#1c1c1c', fontWeight: 400 }}>{c.site}</div>
                          {c.notes && <div style={{ fontSize: 11, color: 'rgba(28,28,28,0.38)', marginTop: 1 }}>{c.notes}</div>}
                        </div>
                      </div>
                    </td>

                    {/* Username */}
                    <td style={{ color: 'rgba(28,28,28,0.6)', fontSize: 13 }}>{c.username}</td>

                    {/* Password */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{
                          fontSize: 13,
                          fontFamily: isRevealed ? 'inherit' : 'monospace',
                          letterSpacing: isRevealed ? 0 : 2,
                          color: isRevealed ? '#1c1c1c' : 'rgba(28,28,28,0.55)',
                          userSelect: isRevealed ? 'text' : 'none',
                        }}>
                          {isRevealed ? c.password : '••••••••••'}
                        </span>
                        <button
                          onClick={() => toggleReveal(c.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
                          title={isRevealed ? 'Hide' : 'Reveal'}
                        >
                          <IcoEye off={isRevealed} />
                        </button>
                        <button
                          onClick={() => copyPw(c.id, c.password)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
                          title="Copy password"
                        >
                          {isCopied
                            ? <span style={{ fontSize: 11, color: '#22c55e', fontWeight: 600 }}>✓</span>
                            : <IcoCopy />}
                        </button>
                      </div>
                    </td>

                    {/* URL */}
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.45)' }}>
                      {c.url ? (
                        <a
                          href={c.url.startsWith('http') ? c.url : `https://${c.url}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'rgba(28,28,28,0.5)', textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: 'rgba(28,28,28,0.2)' }}
                          onClick={e => e.stopPropagation()}
                        >
                          {c.url}
                        </a>
                      ) : '—'}
                    </td>

                    {/* Category */}
                    <td>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center',
                        background: 'rgba(28,28,28,0.05)', color: 'rgba(28,28,28,0.6)',
                        borderRadius: 999, padding: '3px 10px', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap',
                      }}>
                        {c.category}
                      </span>
                    </td>

                    {/* Updated */}
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.4)', whiteSpace: 'nowrap' }}>{c.updatedAt}</td>

                    {/* Menu */}
                    <td onClick={e => e.stopPropagation()}>
                      <RowMenu
                        onEdit={() => setModal(c)}
                        onDelete={() => handleDelete(c.id)}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <span className="pagination-info">{filtered.length} credential{filtered.length !== 1 ? 's' : ''}</span>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <button className="pagination-btn" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={`pagination-page${p === safePage ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="pagination-btn" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>›</button>
              </div>
            </div>
          )}
        </div>

          </div>{/* end main content */}
        </div>{/* end flex row */}
      </main>

      {/* Create / Edit modal */}
      {modal !== null && (
        <CredentialModal
          initial={modal === 'create' ? null : modal}
          folders={folders}
          defaultFolderId={activeFolder}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </PageLayout>
  )
}
