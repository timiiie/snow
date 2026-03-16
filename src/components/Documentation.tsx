import { useState, useRef, useEffect, useMemo } from 'react'
import StatusIndicator from './StatusIndicator'
import { useApp } from '../contexts/AppContext'
import PageLayout from './PageLayout'

type Role = 'admin' | 'editor'

type DocStatus = 'Published' | 'Draft' | 'Awaiting Approval'

type BulletItem = { bold?: string; rest: string }
type Section = { heading: string; bullets: BulletItem[] }

interface DocVersion {
  id: number
  summary: string
  author: string
  date: string
  snapshot: { overview: string; sections: Section[] }
}

interface Doc {
  id: number
  title: string
  author: string
  date: string
  status: DocStatus
  icon: 'layers' | 'book'
  category: string
  overview: string
  sections: Section[]
  versions: DocVersion[]
}

type CIStatus = 'Active' | 'Inactive' | 'Decommissioned'
type CIType = 'Server' | 'Workstation' | 'Network Device' | 'Printer' | 'Access Point' | 'Switch' | 'Firewall' | 'Other'

interface ConfigurationItem {
  id: number
  name: string
  type: CIType
  ip: string
  serial: string
  os: string
  vendor: string
  location: string
  status: CIStatus
  notes: string
}

const initialDocs: Doc[] = [
  {
    id: 1,
    title: 'Network Topology & Infrastructure',
    author: 'Ebitimi Iyoro',
    date: 'Mar 8, 2026',
    status: 'Published',
    icon: 'layers',
    category: 'Infrastructure',
    overview: 'This document describes the physical and logical network topology deployed across the Charterhouse Lagos campus.',
    versions: [
      { id: 1, summary: 'Initial draft', author: 'Ebitimi Iyoro', date: 'Feb 20, 2026', snapshot: { overview: 'Initial network overview.', sections: [] } },
      { id: 2, summary: 'Added VLAN details and core equipment list', author: 'Ebitimi Iyoro', date: 'Mar 8, 2026', snapshot: { overview: 'This document describes the physical and logical network topology deployed across the Charterhouse Lagos campus.', sections: [] } },
    ],
    sections: [
      {
        heading: 'Network Segments',
        bullets: [
          { bold: 'VLAN 10', rest: ' – Admin: 192.168.10.0/24 — Finance, HR, IT Management' },
          { bold: 'VLAN 20', rest: ' – Academic: 192.168.20.0/24 — Classrooms, labs, teacher devices' },
          { bold: 'VLAN 30', rest: ' – Guest: 192.168.30.0/24 — Isolated internet-only access' },
          { bold: 'VLAN 99', rest: ' – Management: 10.0.99.0/24 — Network devices only' },
        ],
      },
      {
        heading: 'Core Equipment',
        bullets: [
          { bold: 'Firewall:', rest: ' Cisco ASA 5506-X (Primary gateway)' },
          { bold: 'Core Switch:', rest: ' Cisco SG350-28 (VLAN trunking)' },
          { bold: 'Wireless:', rest: ' Ubiquiti UniFi AP AC Pro × 4 (Floors 1–2)' },
          { bold: 'Internet:', rest: ' Spectranet Fibre 100Mbps (Primary) + MTN 4G Backup' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Onboarding Checklist – New Staff',
    author: 'Chinaza Ukaegbu',
    date: 'Mar 5, 2026',
    status: 'Published',
    icon: 'book',
    category: 'Infrastructure',
    versions: [
      { id: 1, summary: 'Created onboarding template', author: 'Chinaza Ukaegbu', date: 'Mar 5, 2026', snapshot: { overview: 'Step-by-step onboarding process.', sections: [] } },
    ],
    overview: 'This document outlines the step-by-step onboarding process for new staff joining Charterhouse Lagos, covering system access, device provisioning, and orientation.',
    sections: [
      {
        heading: 'Checklist Items',
        bullets: [
          { rest: 'Create user account in Active Directory' },
          { rest: 'Issue staff laptop and configure device policy' },
          { rest: 'Grant access to email, shared drives, and internal portals' },
          { rest: 'Schedule IT orientation session' },
          { rest: 'Register device in asset management system' },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Offloading Checklist – New Staff',
    author: 'Chinaza Ukaegbu',
    date: 'Mar 5, 2026',
    status: 'Draft',
    icon: 'book',
    category: 'Compliance',
    versions: [],
    overview: 'This document outlines the offboarding procedure for departing staff, ensuring all access is revoked, assets are returned, and data is securely handled.',
    sections: [
      {
        heading: 'Checklist Items',
        bullets: [
          { rest: 'Disable Active Directory account on last working day' },
          { rest: 'Revoke access to all systems and portals' },
          { rest: 'Retrieve company devices and update asset register' },
          { rest: 'Transfer ownership of files and shared resources' },
          { rest: 'Archive email account for 90 days' },
        ],
      },
    ],
  },
]

const statusCfg: Record<DocStatus, { color: string; border: string; bg: string }> = {
  Published:          { color: '#16A34A', border: '#22C55E',  bg: 'rgba(34,197,94,0.08)'   },
  Draft:              { color: '#C2410C', border: '#F97316',  bg: 'rgba(249,115,22,0.08)'  },
  'Awaiting Approval':{ color: '#6D28D9', border: '#8B5CF6',  bg: 'rgba(139,92,246,0.08)'  },
}

const allStatuses: DocStatus[] = ['Draft', 'Awaiting Approval', 'Published']

function IconLayers() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M2 17L12 22L22 17" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 12L12 17L22 12" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IconBook() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 7h8M8 11h6" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  )
}

function IconLock() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

const PRESET_CATEGORIES = ['Infrastructure', 'Compliance', 'Security', 'Operations', 'HR', 'Finance', 'Legal', 'Governance']

function NewDocModal({ existingCategories, currentUser, onClose, onCreate }: {
  existingCategories: string[]
  currentUser: string
  onClose: () => void
  onCreate: (doc: Doc) => void
}) {
  const [title, setTitle]           = useState('')
  const [category, setCategory]     = useState('')
  const [catOpen, setCatOpen]       = useState(false)
  const [status, setStatus]         = useState<DocStatus>('Draft')
  const [icon, setIcon]             = useState<'layers' | 'book'>('layers')
  const [overview, setOverview]     = useState('')
  const catRef = useRef<HTMLDivElement>(null)
  useClickOutside(catRef, () => setCatOpen(false))

  const allCats = Array.from(new Set([...PRESET_CATEGORIES, ...existingCategories])).sort()
  const filtered = allCats.filter(c => c.toLowerCase().includes(category.toLowerCase()) && c.toLowerCase() !== category.toLowerCase())

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    onCreate({
      id: Date.now(),
      title: title.trim(),
      author: currentUser,
      date: dateStr,
      status,
      icon,
      category: category.trim() || 'General',
      overview: overview.trim(),
      sections: [],
      versions: [],
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width: 520, maxWidth: '95vw' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span style={{ fontSize: 15, fontWeight: 600 }}>New Document</span>
          <button className="modal-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            {/* Icon + Title row */}
            <div style={{ display: 'flex', gap: 12 }}>
              {/* Icon picker */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.45)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Icon</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['layers', 'book'] as const).map(ic => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      style={{
                        width: 44, height: 44, borderRadius: 10, border: `1.5px solid ${icon === ic ? '#1c1c1c' : 'rgba(28,28,28,0.12)'}`,
                        background: icon === ic ? 'rgba(28,28,28,0.05)' : 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
                      }}
                    >
                      {ic === 'layers' ? <IconLayers /> : <IconBook />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.45)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Title <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  autoFocus
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Incident Response Runbook"
                  style={{ border: '1px solid rgba(28,28,28,0.12)', borderRadius: 8, padding: '9px 12px', fontSize: 13, fontFamily: 'inherit', outline: 'none', color: '#1c1c1c', background: 'white' }}
                  onFocus={e => (e.target.style.borderColor = '#1c1c1c')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(28,28,28,0.12)')}
                />
              </div>
            </div>

            {/* Category + Status row */}
            <div style={{ display: 'flex', gap: 12 }}>
              {/* Category */}
              <div ref={catRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.45)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Category</label>
                <input
                  value={category}
                  onChange={e => { setCategory(e.target.value); setCatOpen(true) }}
                  onFocus={() => setCatOpen(true)}
                  placeholder="e.g. Infrastructure"
                  style={{ border: '1px solid rgba(28,28,28,0.12)', borderRadius: 8, padding: '9px 12px', fontSize: 13, fontFamily: 'inherit', outline: 'none', color: '#1c1c1c', background: 'white' }}
                  onBlur={e => (e.target.style.borderColor = 'rgba(28,28,28,0.12)')}
                  onFocusCapture={e => (e.target.style.borderColor = '#1c1c1c')}
                />
                {catOpen && filtered.length > 0 && (
                  <div className="editor-dropdown" style={{ top: 'calc(100% + 4px)', minWidth: '100%' }}>
                    {filtered.map(c => (
                      <button key={c} type="button" className="editor-dropdown-item"
                        onMouseDown={() => { setCategory(c); setCatOpen(false) }}>{c}</button>
                    ))}
                  </div>
                )}
              </div>

              {/* Status */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.45)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</label>
                <div style={{ display: 'flex', gap: 4 }}>
                  {(['Draft', 'Awaiting Approval', 'Published'] as DocStatus[]).map(s => {
                    const cfg = statusCfg[s]
                    const active = status === s
                    return (
                      <button key={s} type="button" onClick={() => setStatus(s)} style={{
                        flex: 1, padding: '7px 4px', borderRadius: 7, fontSize: 11, fontFamily: 'inherit', cursor: 'pointer',
                        border: `1px solid ${active ? cfg.border : 'rgba(28,28,28,0.1)'}`,
                        background: active ? cfg.bg : 'white',
                        color: active ? cfg.color : 'rgba(28,28,28,0.45)',
                        fontWeight: active ? 600 : 400, transition: 'all 0.15s',
                      }}>
                        {s === 'Awaiting Approval' ? 'Pending' : s}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Overview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.45)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Overview</label>
              <textarea
                value={overview}
                onChange={e => setOverview(e.target.value)}
                placeholder="Briefly describe the purpose of this document…"
                rows={3}
                style={{ border: '1px solid rgba(28,28,28,0.12)', borderRadius: 8, padding: '9px 12px', fontSize: 13, fontFamily: 'inherit', outline: 'none', color: '#1c1c1c', resize: 'vertical', lineHeight: 1.55, background: 'white' }}
                onFocus={e => (e.target.style.borderColor = '#1c1c1c')}
                onBlur={e => (e.target.style.borderColor = 'rgba(28,28,28,0.12)')}
              />
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={!title.trim()}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
              Create &amp; Open Editor
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function StatusDropdown({ current, role, onChange, plain }: {
  current: DocStatus
  role: Role
  onChange: (s: DocStatus) => void
  plain?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const sc = statusCfg[current]

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        className={plain ? 'editor-status-btn' : 'doc-badge'}
        onClick={() => setOpen(o => !o)}
        style={plain ? undefined : {
          color: sc.color, border: `1px solid ${sc.border}`, background: sc.bg,
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
        }}
      >
        {current}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div className="doc-status-dropdown">
          {allStatuses.map(s => {
            const isPublished = s === 'Published'
            const locked = isPublished && role !== 'admin'
            const cfg = statusCfg[s]
            return (
              <button
                key={s}
                className="doc-status-option"
                disabled={locked}
                onClick={() => { if (!locked) { onChange(s); setOpen(false) } }}
                style={{ opacity: locked ? 0.4 : 1, cursor: locked ? 'not-allowed' : 'pointer' }}
              >
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: cfg.color, flexShrink: 0, display: 'inline-block',
                }} />
                <span style={{ flex: 1, textAlign: 'left' }}>{s}</span>
                {locked && (
                  <span style={{ color: 'rgba(28,28,28,0.35)', display: 'flex', alignItems: 'center' }}>
                    <IconLock />
                  </span>
                )}
                {s === current && !locked && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M20 6L9 17l-5-5" stroke="#1C1C1C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
            )
          })}
          {role !== 'admin' && (
            <div className="doc-status-hint">Only admins can publish</div>
          )}
        </div>
      )}
    </div>
  )
}

function IconBrain() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M9.5 2C7 2 5 4 5 6.5c0 .5.1 1 .3 1.5C3.9 8.6 3 10 3 11.5 3 13.4 4.3 15 6 15.5V17a1 1 0 0 0 1 1h2v3h2v-3h2v3h2v-3h2a1 1 0 0 0 1-1v-1.5c1.7-.5 3-2.1 3-3.9 0-1.6-.9-3-2.3-3.6.2-.5.3-1 .3-1.5C19 4 17 2 14.5 2c-1 0-2 .4-2.7 1-.5-.4-1.4-.7-2.3-.6z" stroke="#1C1C1C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 10h.01M15 10h.01M9.5 13.5s.5 1 2.5 1 2.5-1 2.5-1" stroke="#1C1C1C" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

/* ─── Seed CIs ──────────────────────────────────────────── */
let nextCIId = 7
const SEED_CIS: ConfigurationItem[] = [
  { id:1, name:'Cisco ASA 5506-X',    type:'Firewall',       ip:'10.0.99.1',      serial:'ASA01-CH2019', os:'ASA OS 9.16',    vendor:'Cisco',    location:'Server Room',       status:'Active',       notes:'Primary gateway' },
  { id:2, name:'Cisco SG350-28',      type:'Switch',         ip:'10.0.99.2',      serial:'SW01-CH2020',  os:'Firmware 2.5',   vendor:'Cisco',    location:'Server Room',       status:'Active',       notes:'Core VLAN trunking' },
  { id:3, name:'UniFi AP AC Pro #1',  type:'Access Point',   ip:'192.168.99.10',  serial:'UAP01-2021',   os:'UniFi 6.5',      vendor:'Ubiquiti', location:'Floor 1 – Corridor',status:'Active',       notes:'' },
  { id:4, name:'UniFi AP AC Pro #2',  type:'Access Point',   ip:'192.168.99.11',  serial:'UAP02-2021',   os:'UniFi 6.5',      vendor:'Ubiquiti', location:'Floor 2 – Library', status:'Active',       notes:'' },
  { id:5, name:'Dell PowerEdge R540', type:'Server',         ip:'192.168.10.5',   serial:'SRV01-CH2019', os:'Windows Server 2022', vendor:'Dell', location:'Server Room',   status:'Active',       notes:'AD + File Server' },
  { id:6, name:'HP LaserJet 4015',    type:'Printer',        ip:'192.168.10.40',  serial:'PRT01-2018',   os:'Firmware 41.002', vendor:'HP',      location:'Admin Office',      status:'Decommissioned', notes:'Replaced 2024' },
]

/* ─── Version History Modal ─────────────────────────────── */
function VersionHistoryModal({ doc, onClose, onRestore }: {
  doc: Doc
  onClose: () => void
  onRestore: (v: DocVersion) => void
}) {
  const [confirm, setConfirm] = useState<DocVersion | null>(null)
  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: 560, animation: 'modal-in 0.22s cubic-bezier(0.34,1.26,0.64,1) both' }}>
        <div className="modal-header">
          <span className="modal-title">Version History</span>
          <button className="modal-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className="modal-body" style={{ maxHeight: 420, overflowY: 'auto' }}>
          <div style={{ fontSize: 12, color: 'rgba(28,28,28,0.45)', marginBottom: 14 }}>
            {doc.title} — {doc.versions.length} saved version{doc.versions.length !== 1 ? 's' : ''}
          </div>
          {doc.versions.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>No saved versions yet</div>
          )}
          {[...doc.versions].reverse().map((v, i) => (
            <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid rgba(28,28,28,0.07)' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F9F9FA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, color: 'rgba(28,28,28,0.4)', flexShrink: 0 }}>
                v{doc.versions.length - i}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: '#1c1c1c', fontWeight: 500 }}>{v.summary}</div>
                <div style={{ fontSize: 11, color: 'rgba(28,28,28,0.4)', marginTop: 2 }}>{v.author} · {v.date}</div>
              </div>
              {confirm?.id === v.id ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => { onRestore(v); onClose() }} style={{ background: '#1c1c1c', color: 'white', border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Restore</button>
                  <button onClick={() => setConfirm(null)} style={{ background: 'transparent', color: 'rgba(28,28,28,0.5)', border: '1px solid rgba(28,28,28,0.12)', borderRadius: 7, padding: '5px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
                </div>
              ) : (
                <button onClick={() => setConfirm(v)} style={{ background: 'transparent', color: 'rgba(28,28,28,0.5)', border: '1px solid rgba(28,28,28,0.12)', borderRadius: 7, padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                  Restore
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

/* ─── CI Modal ──────────────────────────────────────────── */
function CIModal({ initial, types, statuses, onSave, onClose }: {
  initial: ConfigurationItem | null
  types: CIType[]
  statuses: CIStatus[]
  onSave: (data: Omit<ConfigurationItem, 'id'>) => void
  onClose: () => void
}) {
  const empty = (): Omit<ConfigurationItem, 'id'> => ({ name:'', type:'Server', ip:'', serial:'', os:'', vendor:'', location:'', status:'Active', notes:'' })
  const [form, setForm] = useState<Omit<ConfigurationItem, 'id'>>(initial ? { name:initial.name, type:initial.type, ip:initial.ip, serial:initial.serial, os:initial.os, vendor:initial.vendor, location:initial.location, status:initial.status, notes:initial.notes } : empty())
  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }
  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: 580, animation: 'modal-in 0.22s cubic-bezier(0.34,1.26,0.64,1) both' }}>
        <div className="modal-header">
          <span className="modal-title">{initial ? 'Edit CI' : 'Add Configuration Item'}</span>
          <button className="modal-close" onClick={onClose}><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg></button>
        </div>
        <div className="modal-body">
          <div className="modal-row">
            <div className="modal-field" style={{ flex: 2 }}>
              <label className="modal-label">Name *</label>
              <input className="modal-input" placeholder="e.g. Cisco ASA 5506-X" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Type</label>
              <select className="modal-input" value={form.type} onChange={e => set('type', e.target.value)} style={{ cursor: 'pointer' }}>
                {types.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">IP Address</label>
              <input className="modal-input" placeholder="e.g. 192.168.1.1" value={form.ip} onChange={e => set('ip', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Serial Number</label>
              <input className="modal-input" placeholder="Serial / Asset tag" value={form.serial} onChange={e => set('serial', e.target.value)} />
            </div>
          </div>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">OS / Firmware</label>
              <input className="modal-input" placeholder="e.g. Windows Server 2022" value={form.os} onChange={e => set('os', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Vendor</label>
              <input className="modal-input" placeholder="e.g. Cisco" value={form.vendor} onChange={e => set('vendor', e.target.value)} />
            </div>
          </div>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Location</label>
              <input className="modal-input" placeholder="e.g. Server Room" value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Status</label>
              <select className="modal-input" value={form.status} onChange={e => set('status', e.target.value)} style={{ cursor: 'pointer' }}>
                {statuses.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-field">
            <label className="modal-label">Notes</label>
            <textarea className="modal-input" placeholder="Any additional notes..." rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'none', lineHeight: 1.5 }} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }} onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={() => { if (form.name.trim()) onSave(form) }} style={{ opacity: !form.name.trim() ? 0.45 : 1 }}>
            {initial ? 'Save changes' : 'Add CI'}
          </button>
        </div>
      </div>
    </div>
  )
}

const FONTS = ['Roboto', 'Arial', 'Georgia', 'Courier New', 'Times New Roman']
const SIZES = [
  { label: 'Small',   value: '1' },
  { label: 'Normal',  value: '3' },
  { label: 'Large',   value: '5' },
  { label: 'Heading', value: '6' },
]

function useClickOutside(ref: React.RefObject<HTMLElement | null>, cb: () => void) {
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) cb()
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [ref, cb])
}

function EditorModal({ doc, role, onClose, onStatusChange, onSave }: {
  doc: Doc
  role: Role
  onClose: () => void
  onStatusChange: (id: number, status: DocStatus) => void
  onSave?: (id: number, updated: Partial<Doc>) => void
}) {
  const [aiOpen, setAiOpen] = useState(false)
  const [aiInput, setAiInput] = useState('')
  const [aiMessages, setAiMessages] = useState<{ id: number; role: 'user' | 'assistant'; content: string }[]>([])
  const [aiLoading, setAiLoading] = useState(false)
  const [tipVisible, setTipVisible] = useState(true)
  const [active, setActive] = useState<Record<string, boolean>>({})
  const [font, setFont] = useState('Roboto')
  const [size, setSize] = useState('Normal')
  const [fontOpen, setFontOpen] = useState(false)
  const [sizeOpen, setSizeOpen] = useState(false)
  const [category, setCategory] = useState(doc.category)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [categoryQuery, setCategoryQuery] = useState('')
  const [customCategories, setCustomCategories] = useState<string[]>([])

  const editorRef      = useRef<HTMLDivElement>(null)
  const textColorRef   = useRef<HTMLInputElement>(null)
  const highlightRef   = useRef<HTMLInputElement>(null)
  const imageRef       = useRef<HTMLInputElement>(null)
  const fontRef        = useRef<HTMLDivElement>(null)
  const sizeRef        = useRef<HTMLDivElement>(null)
  const categoryRef    = useRef<HTMLDivElement>(null)
  const aiInputRef     = useRef<HTMLTextAreaElement>(null)
  const aiScrollRef    = useRef<HTMLDivElement>(null)

  useClickOutside(fontRef,     () => setFontOpen(false))
  useClickOutside(sizeRef,     () => setSizeOpen(false))
  useClickOutside(categoryRef, () => setCategoryOpen(false))

  useEffect(() => {
    if (aiScrollRef.current) {
      aiScrollRef.current.scrollTop = aiScrollRef.current.scrollHeight
    }
  }, [aiMessages, aiLoading])

  useEffect(() => {
    const t = setTimeout(() => setTipVisible(false), 5000)
    return () => clearTimeout(t)
  }, [])

  function appendSection(title: string, bullets: { bold: string; rest: string }[]) {
    if (!editorRef.current) return
    const div = document.createElement('div')
    div.className = 'editor-section'
    div.innerHTML = `<div class="editor-section-title">${title}</div><ul class="editor-section-bullets">${
      bullets.map(b => `<li><strong>${b.bold}</strong>${b.rest}</li>`).join('')
    }</ul>`
    editorRef.current.appendChild(div)
    editorRef.current.scrollTop = editorRef.current.scrollHeight
  }

  function applyAiChange(msg: string): string {
    if (!editorRef.current) return 'Unable to access document content.'
    const el = editorRef.current
    const q = msg.toLowerCase()

    const wants = (words: string[]) => words.some(w => q.includes(w))
    const isAdd = wants(['add', 'create', 'insert', 'include', 'generate', 'write', 'append'])

    // ── ADD TROUBLESHOOTING ──────────────────────────────────────────────────
    if (isAdd && wants(['troubleshoot', 'debug', 'diagnos', 'issue', 'fault', 'incident response'])) {
      appendSection('Troubleshooting & Incident Response', [
        { bold: 'Initial Triage:', rest: ' Identify the affected CI using the CMDB asset register. Confirm current operational status and impact scope before any remediation steps.' },
        { bold: 'Log Analysis:', rest: ' Retrieve system and application logs from the centralised SIEM (e.g., Splunk, ELK Stack). Filter for error codes, anomalous authentication attempts, and service failures.' },
        { bold: 'Isolation Procedure:', rest: ' If a security incident is suspected, immediately isolate the affected node from the production VLAN. Notify the SOC and raise a P1 ticket.' },
        { bold: 'Escalation Matrix:', rest: ' L1 Support (0–15 min) → L2 Infrastructure (15–30 min) → L3 Engineering (30–60 min) → Vendor TAC if unresolved within 2 hours.' },
        { bold: 'RCA & Post-Incident Review:', rest: ' Document root cause, corrective actions, and preventive measures within 48 hours. Store in the incident management system for audit trail.' },
      ])
      return 'Added a Troubleshooting & Incident Response section with triage steps, log analysis guidance, isolation procedure, and a tiered escalation matrix.'
    }

    // ── ADD BACKUP / DR ──────────────────────────────────────────────────────
    if (isAdd && wants(['backup', 'recovery', 'restore', 'disaster', 'dr', 'failover', 'rto', 'rpo'])) {
      appendSection('Backup & Disaster Recovery', [
        { bold: 'Backup Schedule:', rest: ' Full backup every Sunday 02:00 UTC; incremental nightly at 01:00 UTC. Retention: 30 days on-premise, 90 days offsite (AWS S3, AES-256 encrypted).' },
        { bold: 'RTO / RPO Targets:', rest: ' Tier-1 critical systems: RTO 4 hours / RPO 1 hour. Tier-2 standard systems: RTO 24 hours / RPO 24 hours. Targets reviewed annually.' },
        { bold: 'Restore Procedure:', rest: ' Initiate restore via the backup management console. Validate checksum integrity before promotion. Restore to staging first; obtain sign-off before cutover to production.' },
        { bold: 'Failover Activation:', rest: ' DR site activation requires approval from the IT Manager and Head of Infrastructure. Initiate runbook DR-001 and notify all stakeholders via the crisis communication tree.' },
        { bold: 'DR Testing:', rest: ' Quarterly tabletop exercises and bi-annual full failover drills. All test results documented and reviewed by the CISO. Deviations tracked as remediation tasks.' },
      ])
      return 'Added a Backup & Disaster Recovery section covering backup schedules, RTO/RPO targets, restore procedures, failover activation, and quarterly DR testing requirements.'
    }

    // ── ADD SECURITY / ACCESS ────────────────────────────────────────────────
    if (isAdd && wants(['security', 'access', 'iam', 'permission', 'auth', 'privilege', 'mfa', '2fa', 'rbac'])) {
      appendSection('Access Control & Security Policy', [
        { bold: 'Least Privilege:', rest: ' All accounts provisioned with the minimum permissions required to perform their role. Elevated access requires a formal request approved by the CISO.' },
        { bold: 'MFA Enforcement:', rest: ' Multi-factor authentication is mandatory for all accounts with access to production systems, the admin portal, and remote VPN connections.' },
        { bold: 'Privileged Access Management:', rest: ' All privileged sessions conducted via the PAM platform (CyberArk/BeyondTrust). Sessions recorded and subject to quarterly audit.' },
        { bold: 'Account Lifecycle:', rest: ' Provisioning within 4 hours of approved HR onboarding request. Immediate revocation upon termination — accounts disabled within 1 hour of HR notification.' },
        { bold: 'Access Reviews:', rest: ' Bi-annual user access recertification by department managers. Accounts inactive for >30 days automatically disabled pending review.' },
      ])
      return 'Added an Access Control & Security Policy section covering least-privilege, MFA, PAM requirements, account lifecycle, and periodic access review obligations.'
    }

    // ── ADD MONITORING ───────────────────────────────────────────────────────
    if (isAdd && wants(['monitor', 'alert', 'observ', 'metric', 'log', 'siem', 'uptime', 'sla'])) {
      appendSection('Monitoring, Alerting & SLA', [
        { bold: 'Infrastructure Monitoring:', rest: ' All production hosts monitored via Datadog / Zabbix at 60-second polling intervals. Thresholds: CPU >85%, Memory >90%, Disk >80% trigger P2 alerts.' },
        { bold: 'Service Availability Targets:', rest: ' Tier-1: 99.9% (≤8.7 hours downtime/year). Tier-2: 99.5% (≤43.8 hours/year). Availability tracked on the NOC dashboard in real time.' },
        { bold: 'Log Aggregation:', rest: ' Centralised log pipeline: agents (Filebeat/Fluentd) → Logstash → Elasticsearch. Hot retention: 90 days. Cold storage (S3 Glacier): 1 year minimum.' },
        { bold: 'On-Call & Escalation:', rest: ' PagerDuty manages on-call rotations. P1 alerts require acknowledgement within 5 minutes. Unacknowledged alerts auto-escalate to the backup engineer at 10 minutes.' },
        { bold: 'Capacity Planning:', rest: ' Monthly utilisation reports generated by the infrastructure team. Provisioning initiated when any resource sustains >70% utilisation over 7 consecutive days.' },
      ])
      return 'Added a Monitoring, Alerting & SLA section with metric thresholds, availability targets, log pipeline details, on-call escalation rules, and capacity planning guidelines.'
    }

    // ── ADD PATCH / CHANGE ───────────────────────────────────────────────────
    if (isAdd && wants(['patch', 'update', 'maintenance', 'change', 'cab', 'release', 'deploy'])) {
      appendSection('Patch Management & Change Control', [
        { bold: 'Patch Classification:', rest: ' Critical (CVSS ≥9.0): deploy within 24 hours. High (7.0–8.9): within 7 days. Medium/Low: within 30 days. Emergency patches bypass CAB with IT Manager approval.' },
        { bold: 'Change Advisory Board:', rest: ' All standard changes require CAB approval at least 48 hours prior. Emergency changes approved by the IT Manager with retrospective CAB review within 48 hours.' },
        { bold: 'Maintenance Windows:', rest: ' Standard window: Saturday 22:00–02:00 UTC. Extended maintenance (>2 hours) requires 72-hour stakeholder notification and executive sign-off.' },
        { bold: 'Rollback Procedure:', rest: ' Every change must include a tested rollback plan documented in the change record. Rollback must be initiated within 30 minutes if validation fails post-deployment.' },
        { bold: 'Post-Change Validation:', rest: ' Smoke tests executed within 30 minutes of completion. Monitoring dashboards reviewed for a minimum of 2 hours. Change record closed with outcomes documented.' },
      ])
      return 'Added a Patch Management & Change Control section with CVSS-based patch SLAs, CAB process, maintenance windows, rollback requirements, and post-change validation steps.'
    }

    // ── ADD NETWORK ──────────────────────────────────────────────────────────
    if (isAdd && wants(['network', 'vlan', 'subnet', 'firewall', 'dns', 'routing', 'topology', 'switch'])) {
      appendSection('Network Architecture & Configuration', [
        { bold: 'Topology:', rest: ' Three-tier architecture — Core (10GbE, dual-stack), Distribution (1GbE), Access. Redundant uplinks with LACP bonding; spanning tree (RSTP) configured on all switches.' },
        { bold: 'VLAN Segmentation:', rest: ' VLAN 10: Management, VLAN 20: Production, VLAN 30: DMZ, VLAN 40: Guest/IoT. Inter-VLAN routing restricted via ACLs; default-deny between security zones.' },
        { bold: 'DNS & DHCP:', rest: ' Internal DNS: Active Directory integrated, dual authoritative servers. DHCP scopes managed with 8-hour lease times. Static reservations for all servers and network infrastructure.' },
        { bold: 'Firewall Policy:', rest: ' Default-deny inbound. All outbound traffic inspected via NGFW (Palo Alto / Fortinet). Rule base reviewed quarterly; unused rules removed within 30 days of identification.' },
        { bold: 'Bandwidth & QoS:', rest: ' QoS policies enforce DSCP EF for voice, AF41 for video conferencing, and BE for general traffic. Internet circuit utilisation reviewed monthly; upgrade threshold at 70% sustained load.' },
      ])
      return 'Added a Network Architecture & Configuration section covering topology, VLAN segmentation, DNS/DHCP, firewall policy, and QoS/bandwidth management.'
    }

    // ── ADD GENERIC SECTION ──────────────────────────────────────────────────
    if (isAdd) {
      appendSection('Standard Operating Procedure', [
        { bold: 'Scope:', rest: ' This procedure applies to all IT personnel responsible for the management, maintenance, and support of the described system or service.' },
        { bold: 'Prerequisites:', rest: ' Valid administrative credentials, active VPN session to the management network, and a CAB-approved change record prior to execution.' },
        { bold: 'Execution Steps:', rest: ' Follow the documented runbook sequentially. Verify each step before proceeding. Any unexpected behaviour must be reported to the team lead immediately.' },
        { bold: 'Validation:', rest: ' Confirm system health via the monitoring dashboard. Validate expected service behaviour and obtain requester sign-off before closing the task.' },
        { bold: 'Documentation:', rest: ' Record all actions, timestamps, and outcomes in the IT service management platform (ServiceNow / Jira). Entries are subject to periodic audit.' },
      ])
      return 'Added a Standard Operating Procedure section with scope, prerequisites, execution steps, validation requirements, and documentation obligations.'
    }

    // ── IMPROVE / REWRITE ────────────────────────────────────────────────────
    if (wants(['improve', 'enhance', 'optimis', 'optimiz', 'rewrite', 'revise', 'professional', 'better', 'refine', 'polish'])) {
      const overviewEl = el.querySelector<HTMLElement>('.editor-section-text')
      if (overviewEl && overviewEl.textContent && overviewEl.textContent.trim().length > 10) {
        const original = overviewEl.textContent.trim()
        overviewEl.innerHTML = `This document defines the authorised procedures, technical specifications, and operational requirements governing ${original}. All IT personnel must adhere to the processes outlined herein. Deviations from this document require written approval from the IT Manager and must be recorded in the change management system as a formal exception.`
      }
      let improved = 0
      el.querySelectorAll<HTMLElement>('.editor-section-bullets li').forEach(li => {
        if (!li.querySelector('strong') && li.textContent && li.textContent.length > 15 && improved < 5) {
          const labels = ['Requirement:', 'Action:', 'Verify:', 'Ensure:', 'Note:']
          li.innerHTML = `<strong>${labels[improved % labels.length]}</strong> ${li.textContent.trim()}`
          improved++
        }
      })
      return `Enhanced the document with authoritative IT language and a formal scope statement in the overview. ${improved > 0 ? `${improved} bullet points updated with explicit action labels.` : ''} The document now meets standard IT governance documentation requirements.`
    }

    // ── EXPAND / ELABORATE ───────────────────────────────────────────────────
    if (wants(['expand', 'elaborate', 'more detail', 'add more', 'flesh out', 'extend', 'detail'])) {
      const sections = el.querySelectorAll('.editor-section')
      const last = sections[sections.length - 1]
      const ul = last?.querySelector('ul')
      if (ul) {
        const extra = [
          { bold: 'Compliance Alignment:', rest: ' All procedures must conform to ISO 27001, NIST CSF, and applicable regulatory obligations (GDPR, PCI-DSS). Non-compliance must be escalated to the CISO.' },
          { bold: 'Documentation Standards:', rest: ' All configuration changes must be reflected in the CMDB within 24 hours of implementation. Version-controlled documents stored in the IT knowledge base.' },
          { bold: 'Review & Ownership:', rest: ' This document is owned by the IT Operations Lead and subject to annual review or following any significant infrastructure change or security incident.' },
        ]
        extra.forEach(b => {
          const li = document.createElement('li')
          li.innerHTML = `<strong>${b.bold}</strong>${b.rest}`
          ul.appendChild(li)
        })
        return 'Expanded the last section with compliance alignment requirements, documentation standards, and a defined ownership and review cycle — consistent with ISO 27001 control objectives.'
      }
      return 'No section with bullet points was found to expand. Try asking me to add a specific section first.'
    }

    // ── SUMMARISE ────────────────────────────────────────────────────────────
    if (wants(['summariz', 'summarise', 'shorten', 'condense', 'brief', 'tldr', 'concise'])) {
      const overviewEl = el.querySelector<HTMLElement>('.editor-section-text')
      if (overviewEl && overviewEl.textContent) {
        const words = overviewEl.textContent.trim().split(/\s+/)
        if (words.length > 25) {
          overviewEl.textContent = words.slice(0, 25).join(' ') + '.'
          return `Condensed the overview to a concise executive summary (25 words). Technical sections remain intact for operational reference.`
        }
      }
      return 'The overview is already concise. No changes were required.'
    }

    // ── FORMAT / STRUCTURE ───────────────────────────────────────────────────
    if (wants(['format', 'structure', 'organis', 'organiz', 'clean up', 'tidy', 'number', 'reorder'])) {
      const titles = el.querySelectorAll<HTMLElement>('.editor-section-title')
      let count = 0
      titles.forEach((t, i) => {
        if (!/^\d+\./.test(t.textContent || '')) {
          t.textContent = `${i + 1}. ${t.textContent}`
          count++
        }
      })
      return count > 0
        ? `Structured the document with numbered section headings (${count} sections updated). Numbered references improve auditability and enable precise cross-referencing within related change records.`
        : 'Section headings are already numbered. No formatting changes required.'
    }

    // ── REMOVE SECTION ───────────────────────────────────────────────────────
    if (wants(['remove', 'delete'])) {
      const titles = Array.from(el.querySelectorAll('.editor-section-title'))
      const match = titles.find(t => {
        const title = (t.textContent || '').toLowerCase()
        return q.split(' ').some(word => word.length > 4 && title.includes(word))
      })
      if (match) {
        const section = match.closest('.editor-section')
        const titleText = match.textContent
        section?.remove()
        return `Removed the "${titleText}" section from the document. This action can be undone by refreshing the editor without saving.`
      }
      return "I couldn't identify which section to remove. Please specify the section name, e.g. \"Remove the Troubleshooting section\"."
    }

    // ── DEFAULT ──────────────────────────────────────────────────────────────
    return `I can directly modify this document. Try commands like:\n• "Add a troubleshooting section"\n• "Add a backup and recovery section"\n• "Add a monitoring section"\n• "Improve the document"\n• "Expand the last section"\n• "Format with numbered headings"\n• "Remove the [section name] section"`
  }

  function parseEditorContent(): Partial<Doc> {
    const el = editorRef.current
    if (!el) return {}
    const sectionEls = Array.from(el.querySelectorAll<HTMLElement>('.editor-section'))
    let overview = doc.overview
    const sections: Section[] = []

    if (sectionEls.length > 0) {
      sectionEls.forEach((sec, i) => {
        const titleEl = sec.querySelector<HTMLElement>('.editor-section-title')
        const title   = titleEl?.textContent?.trim() ?? ''
        if (i === 0 && title === 'Overview') {
          const p = sec.querySelector<HTMLElement>('.editor-section-text, p')
          overview = p?.textContent?.trim() ?? overview
        } else {
          const bulletEls = Array.from(sec.querySelectorAll<HTMLElement>('li'))
          const bullets: BulletItem[] = bulletEls.map(li => {
            const strong = li.querySelector('strong')
            if (strong) {
              const boldText = strong.textContent ?? ''
              const rest = li.textContent?.slice(boldText.length) ?? ''
              return { bold: boldText, rest }
            }
            return { rest: li.textContent ?? '' }
          })
          if (title) sections.push({ heading: title, bullets })
        }
      })
    } else {
      // Free-form text; preserve as overview
      overview = el.textContent?.trim() ?? overview
    }

    return { overview, sections, category }
  }

  function handleSave() {
    const updated = parseEditorContent()
    const today   = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    onSave?.(doc.id, { ...updated, date: today })
    onClose()
  }

  function sendAiMessage() {
    const text = aiInput.trim()
    if (!text || aiLoading) return
    setAiMessages(m => [...m, { id: Date.now(), role: 'user' as const, content: text }])
    setAiInput('')
    setAiLoading(true)
    setTimeout(() => {
      const reply = applyAiChange(text)
      setAiMessages(m => [...m, { id: Date.now() + 1, role: 'assistant' as const, content: reply }])
      setAiLoading(false)
    }, 700 + Math.random() * 500)
  }

  // Build initial HTML once from doc data
  const initialHTML = useMemo(() => {
    const overview = `<div class="editor-section"><div class="editor-section-title">Overview</div><p class="editor-section-text">${doc.overview}</p></div>`
    const sections = doc.sections.map(s =>
      `<div class="editor-section"><div class="editor-section-title">${s.heading}</div><ul class="editor-section-bullets">${
        s.bullets.map(b => `<li>${b.bold ? `<strong>${b.bold}</strong>` : ''}${b.rest}</li>`).join('')
      }</ul></div>`
    ).join('')
    return overview + sections
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Track active formats on selection change
  useEffect(() => {
    function update() {
      try {
        setActive({
          bold:               document.queryCommandState('bold'),
          italic:             document.queryCommandState('italic'),
          underline:          document.queryCommandState('underline'),
          strikeThrough:      document.queryCommandState('strikeThrough'),
          insertOrderedList:  document.queryCommandState('insertOrderedList'),
          insertUnorderedList:document.queryCommandState('insertUnorderedList'),
          justifyCenter:      document.queryCommandState('justifyCenter'),
          justifyRight:       document.queryCommandState('justifyRight'),
          subscript:          document.queryCommandState('subscript'),
          superscript:        document.queryCommandState('superscript'),
        })
      } catch { /* ignore */ }
    }
    document.addEventListener('selectionchange', update)
    return () => document.removeEventListener('selectionchange', update)
  }, [])

  function exec(command: string, value?: string) {
    editorRef.current?.focus()
    document.execCommand(command, false, value)
  }

  function applyFont(f: string) {
    setFont(f)
    setFontOpen(false)
    exec('fontName', f)
  }

  function applySize(s: typeof SIZES[0]) {
    setSize(s.label)
    setSizeOpen(false)
    exec('fontSize', s.value)
  }

  function insertLink() {
    const url = window.prompt('Enter URL:', 'https://')
    if (url) exec('createLink', url)
  }

  function insertImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => exec('insertImage', ev.target?.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const tbBtn = (cmd: string, label: React.ReactNode, title: string, style?: React.CSSProperties) => (
    <button
      key={cmd}
      className={`editor-toolbar-btn${active[cmd] ? ' editor-toolbar-btn--active' : ''}`}
      title={title}
      style={style}
      onMouseDown={e => { e.preventDefault(); exec(cmd) }}
    >
      {label}
    </button>
  )

  return (
    <div className="modal-overlay" style={{ alignItems: 'stretch', padding: '20px' }} onClick={onClose}>
      <div className="editor-modal" onClick={e => e.stopPropagation()}>

        {/* Hidden inputs */}
        <input ref={textColorRef} type="color" defaultValue="#ef4444" style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
          onChange={e => exec('foreColor', e.target.value)} />
        <input ref={highlightRef} type="color" defaultValue="#fef08a" style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
          onChange={e => exec('backColor', e.target.value)} />
        <input ref={imageRef} type="file" accept="image/*" style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
          onChange={insertImage} />

        {/* Header */}
        <div className="editor-header">
          <span className="editor-title">{doc.title}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StatusDropdown current={doc.status} role={role} onChange={s => onStatusChange(doc.id, s)} plain />

            {/* Category selector */}
            <div ref={categoryRef} style={{ position: 'relative' }}>
              <button className="editor-status-btn" onClick={() => { setCategoryOpen(o => !o); setCategoryQuery('') }}>
                {category}
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </button>
              {categoryOpen && (() => {
                const allCategories = ['Infrastructure', 'Security', 'Compliance', ...customCategories]
                const filtered = allCategories.filter(c => c.toLowerCase().includes(categoryQuery.toLowerCase()))
                const canCreate = categoryQuery.trim() && !allCategories.some(c => c.toLowerCase() === categoryQuery.trim().toLowerCase())
                return (
                  <div className="editor-dropdown" style={{ right: 0, left: 'auto', minWidth: 200 }}>
                    <div style={{ padding: '6px 8px 4px' }}>
                      <input
                        className="editor-cat-input"
                        placeholder="Search or create..."
                        value={categoryQuery}
                        autoFocus
                        onChange={e => setCategoryQuery(e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                      />
                    </div>
                    {filtered.map(c => (
                      <button
                        key={c}
                        className={`editor-dropdown-item${c === category ? ' editor-dropdown-item--active' : ''}`}
                        onMouseDown={e => { e.preventDefault(); setCategory(c); setCategoryOpen(false); setCategoryQuery('') }}
                      >
                        {c}
                      </button>
                    ))}
                    {canCreate && (
                      <button
                        className="editor-dropdown-item"
                        style={{ color: '#95A4FC', display: 'flex', alignItems: 'center', gap: 6 }}
                        onMouseDown={e => {
                          e.preventDefault()
                          const newCat = categoryQuery.trim()
                          setCustomCategories(prev => [...prev, newCat])
                          setCategory(newCat)
                          setCategoryOpen(false)
                          setCategoryQuery('')
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                        Create "{categoryQuery.trim()}"
                      </button>
                    )}
                    {filtered.length === 0 && !canCreate && (
                      <div style={{ fontSize: 12, color: 'rgba(28,28,28,0.4)', padding: '8px 10px', textAlign: 'center' }}>No categories found</div>
                    )}
                  </div>
                )
              })()}
            </div>

            <button className="btn primary" style={{ padding: '7px 18px', fontSize: 13, borderRadius: 8 }} onClick={handleSave}>Save</button>
            <button className="modal-close" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="editor-toolbar">

          {/* Font family */}
          <div ref={fontRef} style={{ position: 'relative' }}>
            <div className="editor-toolbar-select" onClick={() => { setSizeOpen(false); setFontOpen(o => !o) }}>
              <span>{font}</span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </div>
            {fontOpen && (
              <div className="editor-dropdown">
                {FONTS.map(f => (
                  <button key={f} className={`editor-dropdown-item${f === font ? ' editor-dropdown-item--active' : ''}`}
                    style={{ fontFamily: f }} onMouseDown={e => { e.preventDefault(); applyFont(f) }}>{f}</button>
                ))}
              </div>
            )}
          </div>

          <div className="editor-toolbar-divider"/>

          {/* Font size */}
          <div ref={sizeRef} style={{ position: 'relative' }}>
            <div className="editor-toolbar-select" onClick={() => { setFontOpen(false); setSizeOpen(o => !o) }}>
              <span>{size}</span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </div>
            {sizeOpen && (
              <div className="editor-dropdown">
                {SIZES.map(s => (
                  <button key={s.label} className={`editor-dropdown-item${s.label === size ? ' editor-dropdown-item--active' : ''}`}
                    onMouseDown={e => { e.preventDefault(); applySize(s) }}>{s.label}</button>
                ))}
              </div>
            )}
          </div>

          <div className="editor-toolbar-divider"/>

          {tbBtn('bold',         <strong>B</strong>, 'Bold')}
          {tbBtn('italic',       <em>i</em>,          'Italic')}
          {tbBtn('underline',    <u>U</u>,             'Underline')}
          {tbBtn('strikeThrough',<s>S</s>,             'Strikethrough')}

          <div className="editor-toolbar-divider"/>

          {/* Text color */}
          <button className="editor-toolbar-btn" title="Text color" onMouseDown={e => { e.preventDefault(); textColorRef.current?.click() }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 7l-4 10h2l1-3h6l1 3h2L13 7H9zm0 5.5L12 8l3 4.5H9z" fill="#1C1C1C"/><rect x="3" y="19" width="18" height="2.5" rx="1" fill="#ef4444"/></svg>
          </button>
          {/* Highlight */}
          <button className="editor-toolbar-btn" title="Highlight" onMouseDown={e => { e.preventDefault(); highlightRef.current?.click() }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15.5 2.5l6 6-10 10H5.5v-6l10-10z" stroke="#1C1C1C" strokeWidth="1.6" strokeLinejoin="round"/><path d="M13 5l6 6" stroke="#1C1C1C" strokeWidth="1.6"/><path d="M3 21h6" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round"/></svg>
          </button>

          <div className="editor-toolbar-divider"/>

          {tbBtn('insertOrderedList',   <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M10 6h11M10 12h11M10 18h11M4 6l1-1v4" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>, 'Numbered list')}
          {tbBtn('insertUnorderedList', <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>, 'Bullet list')}
          {tbBtn('justifyCenter',       <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M6 12h12M4 18h16" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>, 'Align center')}
          {tbBtn('justifyRight',        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M9 12h12M5 18h16" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>, 'Align right')}

          <div className="editor-toolbar-divider"/>

          {tbBtn('subscript',   <span style={{ fontSize: 12 }}>x<sub>2</sub></span>,  'Subscript')}
          {tbBtn('superscript', <span style={{ fontSize: 12 }}>x<sup>2</sup></span>, 'Superscript')}

          <div className="editor-toolbar-divider"/>

          {/* Link */}
          <button className="editor-toolbar-btn" title="Insert link" onMouseDown={e => { e.preventDefault(); insertLink() }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </button>
          {/* Image */}
          <button className="editor-toolbar-btn" title="Insert image" onMouseDown={e => { e.preventDefault(); imageRef.current?.click() }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="#1C1C1C" strokeWidth="1.8"/><circle cx="8.5" cy="8.5" r="1.5" fill="#1C1C1C"/><path d="m21 15-5-5L5 21" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>

        {/* Editable content */}
        <div
          ref={editorRef}
          className="editor-body"
          contentEditable
          suppressContentEditableWarning
          dangerouslySetInnerHTML={{ __html: initialHTML }}
        />

        {/* AI chat panel — shown only when open */}
        {aiOpen && (
          <div className="editor-ai-panel">
            {/* Messages */}
            <div className="editor-ai-messages" ref={aiScrollRef}>
              {aiMessages.length === 0 && (
                <div className="editor-ai-empty">
                  <IconBrain />
                  <span>Ask Timie anything about this document</span>
                </div>
              )}
              {aiMessages.map(msg => (
                <div key={msg.id} className={`editor-ai-msg editor-ai-msg--${msg.role}`}>
                  {msg.role === 'assistant' && (
                    <span className="editor-ai-avatar"><IconBrain /></span>
                  )}
                  <div className="editor-ai-bubble">{msg.content}</div>
                </div>
              ))}
              {aiLoading && (
                <div className="editor-ai-msg editor-ai-msg--assistant">
                  <span className="editor-ai-avatar"><IconBrain /></span>
                  <div className="editor-ai-bubble editor-ai-bubble--thinking">
                    <span className="editor-ai-dot" />
                    <span className="editor-ai-dot" />
                    <span className="editor-ai-dot" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="editor-ai-input-wrap">
              <div className="editor-ai-input-inner">
              <textarea
                ref={aiInputRef}
                className="editor-ai-input"
                placeholder="Ask anything…"
                rows={1}
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAiMessage() } }}
                autoFocus
              />
              <div className="editor-ai-actions">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button className="editor-ai-btn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="#1C1C1C" strokeWidth="2" strokeLinecap="round"/></svg>
                  </button>
                  <button className="editor-ai-btn" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, padding: '3px 8px' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M3 12h12M3 18h15" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
                    Tools
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="editor-ai-btn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke="#1C1C1C" strokeWidth="1.8"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/></svg>
                  </button>
                  <button
                    className="editor-ai-btn"
                    onClick={sendAiMessage}
                    disabled={!aiInput.trim() || aiLoading}
                    style={{ background: aiInput.trim() && !aiLoading ? '#1c1c1c' : 'rgba(28,28,28,0.08)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 19V5M5 12l7-7 7 7" stroke={aiInput.trim() && !aiLoading ? 'white' : 'rgba(28,28,28,0.3)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>
              </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="editor-footer">
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.45)' }}>
            Author: {doc.author}. &nbsp;·&nbsp; Last Saved: {doc.date} &nbsp;·&nbsp; Category: {doc.category}
          </span>
          <div style={{ position: 'relative' }}>
            {tipVisible && (
              <div className="editor-ai-tip">
                <div className="editor-ai-tip-body">
                  <IconBrain />
                  <div>
                    <div className="editor-ai-tip-title">Timie is ready</div>
                    <div className="editor-ai-tip-text">Ask me to add sections, improve writing, or restructure content — changes apply directly to this document.</div>
                  </div>
                </div>
                <button className="editor-ai-tip-close" onClick={() => setTipVisible(false)}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="rgba(28,28,28,0.45)" strokeWidth="2" strokeLinecap="round"/></svg>
                </button>
              </div>
            )}
            <button
              className="editor-ai-toggle"
              onClick={() => { setAiOpen(o => !o); setTipVisible(false) }}
              title={aiOpen ? 'Close AI assistant' : 'Open AI assistant'}
            >
              {aiOpen ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="rgba(28,28,28,0.5)" strokeWidth="1.8" strokeLinecap="round"/></svg>
              ) : (
                <IconBrain />
              )}
              <span>Timie</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function DocModal({ doc, role, onClose, onStatusChange, onRestore, onSave, onDelete }: {
  doc: Doc
  role: Role
  onClose: () => void
  onStatusChange: (id: number, status: DocStatus) => void
  onRestore: (id: number, v: DocVersion) => void
  onSave?: (id: number, updated: Partial<Doc>) => void
  onDelete?: (id: number) => void
}) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (editorOpen) {
    return <EditorModal doc={doc} role={role} onClose={onClose} onStatusChange={onStatusChange} onSave={onSave} />
  }

  if (historyOpen) {
    return <VersionHistoryModal doc={doc} onClose={() => setHistoryOpen(false)} onRestore={v => { onRestore(doc.id, v); setHistoryOpen(false) }} />
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="doc-modal" onClick={e => e.stopPropagation()}>

        <div className="doc-modal-header">
          <div>
            <div className="doc-modal-title">{doc.title}</div>
            <div className="doc-modal-subtitle">{doc.author}. · {doc.date}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => setHistoryOpen(true)}
              title="Version history"
              style={{ background: 'transparent', border: '1px solid rgba(28,28,28,0.12)', borderRadius: 8, cursor: 'pointer', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'rgba(28,28,28,0.55)', fontFamily: 'inherit' }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              History {doc.versions.length > 0 && <span style={{ background: 'rgba(28,28,28,0.08)', borderRadius: 999, padding: '1px 6px', fontSize: 11 }}>{doc.versions.length}</span>}
            </button>
            <button className="modal-close" onClick={onClose} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="doc-modal-meta">
          <div className="doc-modal-meta-row">
            <span className="doc-modal-meta-label">Category</span>
            <span className="doc-modal-meta-value">{doc.category}</span>
          </div>
          <div className="doc-modal-meta-row">
            <span className="doc-modal-meta-label">Status</span>
            <StatusDropdown
              current={doc.status}
              role={role}
              onChange={s => onStatusChange(doc.id, s)}
            />
          </div>
        </div>

        <div className="doc-modal-body">
          <div className="doc-modal-section">
            <div className="doc-modal-section-title">Overview</div>
            <p className="doc-modal-section-text">{doc.overview}</p>
          </div>
          {doc.sections.map(s => (
            <div key={s.heading} className="doc-modal-section">
              <div className="doc-modal-section-title">{s.heading}</div>
              <ul className="doc-modal-bullets">
                {s.bullets.map((b, i) => (
                  <li key={i}>{b.bold && <strong>{b.bold}</strong>}{b.rest}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="modal-footer">
          {confirmDelete ? (
            <>
              <span style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)', flex: 1 }}>Delete this document?</span>
              <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }} onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button className="btn" style={{ background: '#DC2626', color: 'white', border: 'none' }} onClick={() => { onDelete?.(doc.id); onClose() }}>Delete</button>
            </>
          ) : (
            <>
              <button
                className="btn"
                style={{ background: 'transparent', color: '#DC2626', border: '1px solid rgba(220,38,38,0.25)', marginRight: 'auto' }}
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </button>
              <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }} onClick={onClose}>
                Cancel
              </button>
              <button className="btn primary" onClick={() => setEditorOpen(true)}>Open Editor</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const filters = ['All', 'Infrastructure', 'Security', 'Compliance']
type DocSort = 'title' | 'author' | 'date' | 'status'

function parseDocDate(s: string) {
  const d = new Date(s)
  return isNaN(d.getTime()) ? 0 : d.getTime()
}

const statusOrder: Record<DocStatus, number> = { Published: 0, 'Awaiting Approval': 1, Draft: 2 }

export default function Documentation({ activePage, onNavigate }: { activePage: string; onNavigate: (page: string) => void }) {
  const { currentUser } = useApp()
  const role: Role = currentUser.role === 'Administrator' || currentUser.role === 'Manager' ? 'admin' : 'editor'
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<DocSort | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [docs, setDocs] = useState<Doc[]>(initialDocs)
  const [selected, setSelected] = useState<Doc | null>(null)

  function handleSort(col: DocSort) {
    if (sortKey === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(col); setSortDir('asc') }
  }

  const visibleDocs = [...docs]
    .filter(d => {
      const matchCat = activeFilter === 'All' || d.category === activeFilter
      const q = search.toLowerCase()
      return matchCat && (!q || d.title.toLowerCase().includes(q) || d.author.toLowerCase().includes(q) || d.category.toLowerCase().includes(q))
    })
    .sort((a, b) => {
      if (!sortKey) return 0
      let cmp = 0
      if (sortKey === 'title')  cmp = a.title.localeCompare(b.title)
      if (sortKey === 'author') cmp = a.author.localeCompare(b.author)
      if (sortKey === 'date')   cmp = parseDocDate(b.date) - parseDocDate(a.date)
      if (sortKey === 'status') cmp = statusOrder[a.status] - statusOrder[b.status]
      return sortDir === 'asc' ? cmp : -cmp
    })

  const [newDocOpen, setNewDocOpen]       = useState(false)
  const [directEditing, setDirectEditing] = useState<Doc | null>(null)
  const [cis, setCIs] = useState<ConfigurationItem[]>(SEED_CIS)
  const [activeTab, setActiveTab] = useState<'docs' | 'ci'>('docs')
  const [ciModal, setCIModal] = useState<null | 'create' | ConfigurationItem>(null)
  const [ciSearch, setCISearch] = useState('')

  function handleStatusChange(id: number, status: DocStatus) {
    setDocs(prev => prev.map(d => d.id === id ? { ...d, status } : d))
    setSelected(prev => prev && prev.id === id ? { ...prev, status } : prev)
  }

  function handleRestore(docId: number, v: DocVersion) {
    setDocs(prev => prev.map(d => d.id === docId ? { ...d, overview: v.snapshot.overview, sections: v.snapshot.sections } : d))
    setSelected(prev => prev && prev.id === docId ? { ...prev, overview: v.snapshot.overview, sections: v.snapshot.sections } : prev)
  }

  function handleDeleteDoc(id: number) {
    setDocs(prev => prev.filter(d => d.id !== id))
    setSelected(null)
  }

  function handleSaveDoc(id: number, updated: Partial<Doc>) {
    setDocs(prev => prev.map(d => d.id === id ? { ...d, ...updated } : d))
    setSelected(prev => prev && prev.id === id ? { ...prev, ...updated } : prev)
    setDirectEditing(prev => prev && prev.id === id ? { ...prev, ...updated } : prev)
  }

  function handleNewDoc(doc: Doc) {
    setDocs(prev => [doc, ...prev])
    setNewDocOpen(false)
    setDirectEditing(doc)
  }

  const CI_TYPES: CIType[] = ['Server','Workstation','Network Device','Printer','Access Point','Switch','Firewall','Other']
  const CI_STATUSES: CIStatus[] = ['Active','Inactive','Decommissioned']
  const ciStatusColor: Record<CIStatus, string> = { Active: '#16A34A', Inactive: '#C2410C', Decommissioned: '#6B7280' }

  const filteredCIs = cis.filter(ci => {
    const q = ciSearch.toLowerCase()
    return !q || ci.name.toLowerCase().includes(q) || ci.type.toLowerCase().includes(q) || ci.ip.includes(q) || ci.vendor.toLowerCase().includes(q) || ci.location.toLowerCase().includes(q)
  })

  function saveCIModal(data: Omit<ConfigurationItem, 'id'>) {
    if (ciModal === 'create') {
      setCIs(prev => [{ id: nextCIId++, ...data }, ...prev])
    } else if (ciModal && typeof ciModal === 'object') {
      setCIs(prev => prev.map(ci => ci.id === ciModal.id ? { id: ciModal.id, ...data } : ci))
    }
    setCIModal(null)
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
    <main className="content">
      <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
        <h2 className="page-title">Documentation</h2>
        <StatusIndicator status="operational" />
      </div>

      {/* Tab switcher */}
      <div className="ua-filters" style={{ animation: 'stat-in 0.4s ease-out 0.03s both' }}>
        <button className={`ua-filter-tab${activeTab === 'docs' ? ' ua-filter-tab--active' : ''}`} onClick={() => setActiveTab('docs')}>Documents</button>
        <button className={`ua-filter-tab${activeTab === 'ci' ? ' ua-filter-tab--active' : ''}`} onClick={() => setActiveTab('ci')}>Configuration Items</button>
      </div>

      {activeTab === 'ci' ? (
        <>
          <div className="ua-topbar" style={{ animation: 'stat-in 0.4s ease-out 0.05s both' }}>
            <div className="ua-search-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="rgba(28,28,28,0.35)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <input className="ua-search-input" type="text" placeholder="Search CIs…" value={ciSearch} onChange={e => setCISearch(e.target.value)} />
            </div>
            <button className="btn primary ua-add-btn" onClick={() => setCIModal('create')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
              Add CI
            </button>
          </div>
          <div style={{ animation: 'stat-in 0.4s ease-out 0.1s both' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>IP Address</th>
                  <th>OS / Firmware</th>
                  <th>Vendor</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th style={{ width: 80 }} />
                </tr>
              </thead>
              <tbody>
                {filteredCIs.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>No configuration items found</td></tr>
                )}
                {filteredCIs.map((ci, i) => (
                  <tr key={ci.id} style={{ animation: `row-in 0.45s ease-out ${0.1 + i * 0.04}s both` }}>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#1c1c1c' }}>{ci.name}</div>
                      {ci.serial && <div style={{ fontSize: 11, color: 'rgba(28,28,28,0.38)', marginTop: 1 }}>S/N: {ci.serial}</div>}
                    </td>
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.55)' }}>{ci.type}</td>
                    <td style={{ fontSize: 12, fontFamily: 'monospace', color: '#1c1c1c' }}>{ci.ip || '—'}</td>
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.55)' }}>{ci.os || '—'}</td>
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.55)' }}>{ci.vendor || '—'}</td>
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.55)' }}>{ci.location || '—'}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 500, color: ciStatusColor[ci.status] }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: ciStatusColor[ci.status], display: 'inline-block' }} />
                        {ci.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => setCIModal(ci)} style={{ background: 'transparent', border: '1px solid rgba(28,28,28,0.12)', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', color: 'rgba(28,28,28,0.6)' }}>Edit</button>
                        <button onClick={() => setCIs(prev => prev.filter(c => c.id !== ci.id))} style={{ background: 'transparent', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', color: '#DC2626' }}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* CI Modal */}
          {ciModal !== null && (
            <CIModal
              initial={ciModal === 'create' ? null : ciModal}
              types={CI_TYPES}
              statuses={CI_STATUSES}
              onSave={saveCIModal}
              onClose={() => setCIModal(null)}
            />
          )}
        </>
      ) : (
      <>

      <div className="ua-topbar" style={{ animation: 'stat-in 0.4s ease-out 0.05s both' }}>
        <div className="ua-search-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
              stroke="rgba(28,28,28,0.35)" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input className="ua-search-input" type="text" placeholder="Search documents…" value={search} onChange={e => setSearch(e.target.value)} />
          <kbd className="search-kbd">/</kbd>
        </div>
        <button className="btn primary ua-add-btn" onClick={() => setNewDocOpen(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          New Doc
        </button>
      </div>

      <div className="ua-filters" style={{ animation: 'stat-in 0.4s ease-out 0.1s both' }}>
        {filters.map(f => (
          <button
            key={f}
            className={`ua-filter-tab${activeFilter === f ? ' ua-filter-tab--active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Sort bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, animation: 'stat-in 0.4s ease-out 0.13s both' }}>
        <span style={{ fontSize: 11, color: 'rgba(28,28,28,0.35)', marginRight: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Sort</span>
        {(['title', 'author', 'date', 'status'] as DocSort[]).map(col => {
          const active = sortKey === col
          const labels: Record<DocSort, string> = { title: 'Title', author: 'Author', date: 'Date', status: 'Status' }
          return (
            <button
              key={col}
              onClick={() => handleSort(col)}
              style={{
                background: active ? '#1c1c1c' : 'transparent',
                color: active ? 'white' : 'rgba(28,28,28,0.5)',
                border: `1px solid ${active ? '#1c1c1c' : 'rgba(28,28,28,0.12)'}`,
                borderRadius: 999, padding: '4px 12px', fontSize: 12, cursor: 'pointer',
                fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 4,
                transition: 'all 0.15s',
              }}
            >
              {labels[col]}
              {active && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden>
                  {sortDir === 'asc'
                    ? <path d="M12 5l-6 9h12L12 5z" fill="white"/>
                    : <path d="M12 19l6-9H6l6 9z" fill="white"/>}
                </svg>
              )}
            </button>
          )
        })}
        {sortKey && (
          <button
            onClick={() => { setSortKey(null) }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'rgba(28,28,28,0.35)', fontFamily: 'inherit', padding: '4px 6px' }}
          >
            Clear
          </button>
        )}
      </div>

      <div style={{ animation: 'stat-in 0.4s ease-out 0.15s both' }}>
        {visibleDocs.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>
            No documents found
          </div>
        )}
        {visibleDocs.map((doc, i) => {
          const sc = statusCfg[doc.status]
          return (
            <div
              key={doc.id}
              className="doc-row"
              style={{ animationDelay: `${i * 0.07 + 0.18}s` }}
              onClick={() => setSelected(doc)}
            >
              <div className="doc-icon">
                {doc.icon === 'layers' ? <IconLayers /> : <IconBook />}
              </div>
              <div className="doc-info">
                <div className="doc-title">{doc.title}</div>
                <div className="doc-meta">{doc.author}. · {doc.date}</div>
              </div>
              <span className="doc-badge" style={{ color: sc.color, border: `1px solid ${sc.border}`, background: sc.bg }}>
                {doc.status}
              </span>
            </div>
          )
        })}
      </div>

      {selected && (
        <DocModal
          doc={selected}
          role={role}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
          onRestore={handleRestore}
          onSave={handleSaveDoc}
          onDelete={handleDeleteDoc}
        />
      )}

      {directEditing && (
        <EditorModal
          doc={directEditing}
          role={role}
          onClose={() => setDirectEditing(null)}
          onStatusChange={handleStatusChange}
          onSave={handleSaveDoc}
        />
      )}

      {newDocOpen && (
        <NewDocModal
          existingCategories={docs.map(d => d.category)}
          currentUser={currentUser.name}
          onClose={() => setNewDocOpen(false)}
          onCreate={handleNewDoc}
        />
      )}
      </>
      )}
    </main>
    </PageLayout>
  )
}
