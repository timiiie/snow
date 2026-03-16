import { useState } from 'react'
import PageLayout from './PageLayout'
import { useApp, ResourceType, AuditStatus } from '../contexts/AppContext'

interface Props { activePage: string; onNavigate: (page: string) => void }

const TYPE_FILTERS = ['All', 'document', 'asset', 'user', 'password', 'settings', 'system', 'checklist', 'location', 'contact'] as const
const STATUS_FILTERS = ['All', 'success', 'warning', 'error'] as const

const typeLabel: Record<ResourceType, string> = {
  document:  'Document', asset: 'Asset', user: 'User',
  password:  'Password', settings: 'Settings', system: 'System',
  checklist: 'Checklist', location: 'Location', contact: 'Contact',
}
const typeColors: Record<ResourceType, { bg: string; color: string }> = {
  document:  { bg: '#FFF7ED', color: '#EA580C' },
  asset:     { bg: '#F0FDF4', color: '#16A34A' },
  user:      { bg: '#EBF5FF', color: '#2563EB' },
  password:  { bg: '#FDF4FF', color: '#9333EA' },
  settings:  { bg: 'rgba(28,28,28,0.05)', color: 'rgba(28,28,28,0.5)' },
  system:    { bg: '#F0F9FF', color: '#0284C7' },
  checklist: { bg: '#F0FDF4', color: '#15803D' },
  location:  { bg: '#FFF7ED', color: '#C2410C' },
  contact:   { bg: '#EBF5FF', color: '#1D4ED8' },
}
const statusColors: Record<AuditStatus, { dot: string; text: string }> = {
  success: { dot: '#22C55E', text: '#16A34A' },
  warning: { dot: '#F59E0B', text: '#B45309' },
  error:   { dot: '#EF4444', text: '#DC2626' },
}

function typeIcon(type: ResourceType) {
  const c = typeColors[type]
  const icons: Record<ResourceType, React.ReactNode> = {
    document:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    asset:     <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke={c.color} strokeWidth="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    user:      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={c.color} strokeWidth="2"/><path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    password:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke={c.color} strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    settings:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={c.color} strokeWidth="2"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    system:    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="2" y="3" width="20" height="14" rx="2" stroke={c.color} strokeWidth="2"/><path d="M8 21h8M12 17v4" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    checklist: <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M9 11l3 3L22 4" stroke={c.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke={c.color} strokeWidth="2" strokeLinecap="round"/></svg>,
    location:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke={c.color} strokeWidth="2"/><circle cx="12" cy="9" r="2.5" stroke={c.color} strokeWidth="2"/></svg>,
    contact:   <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={c.color} strokeWidth="2" strokeLinecap="round"/><circle cx="9" cy="7" r="4" stroke={c.color} strokeWidth="2"/></svg>,
  }
  return (
    <span style={{ width: 28, height: 28, borderRadius: 8, background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icons[type]}
    </span>
  )
}

function formatTs(d: Date): string {
  const now = new Date()
  const diff = (now.getTime() - d.getTime()) / 1000
  if (diff < 60)    return 'Just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const PAGE_SIZE = 8

export default function Activity({ activePage, onNavigate }: Props) {
  const { auditLog } = useApp()
  const [search, setSearch]         = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('All')
  const [statFilter, setStatFilter] = useState<string>('All')
  const [page, setPage]             = useState(1)

  const filtered = auditLog.filter(e => {
    const q = search.toLowerCase()
    const matchQ = !q || e.action.toLowerCase().includes(q) || e.resource.toLowerCase().includes(q) || e.user.toLowerCase().includes(q)
    const matchT = typeFilter === 'All' || e.resourceType === typeFilter
    const matchS = statFilter === 'All' || e.status === statFilter
    return matchQ && matchT && matchS
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const paged      = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function goPage(p: number) { setPage(Math.max(1, Math.min(p, totalPages))) }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Activity Log</h2>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)' }}>{auditLog.length} total events</span>
        </div>

        {/* Controls */}
        <div className="controls" style={{ animation: 'stat-in 0.4s ease-out 0.07s both' }}>
          <div className="searchbox">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input className="searchbox-input" placeholder="Search actions, resources or users…" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
        </div>

        {/* Type filter tabs */}
        <div className="ua-filters" style={{ animation: 'stat-in 0.4s ease-out 0.1s both' }}>
          {TYPE_FILTERS.map(f => (
            <button key={f} className={`ua-filter-tab${typeFilter === f ? ' ua-filter-tab--active' : ''}`}
              onClick={() => { setTypeFilter(f); setPage(1) }}>
              {f === 'All' ? 'All' : typeLabel[f as ResourceType]}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          {STATUS_FILTERS.filter(f => f !== 'All').map(f => {
            const sc = statusColors[f as AuditStatus]
            const active = statFilter === f
            return (
              <button key={f} onClick={() => { setStatFilter(statFilter === f ? 'All' : f); setPage(1) }} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: active ? 'rgba(28,28,28,0.06)' : 'transparent',
                border: '1px solid rgba(28,28,28,0.1)', borderRadius: 999,
                padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                color: active ? sc.text : 'rgba(28,28,28,0.5)',
                transition: 'all 0.15s',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.dot }} />
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            )
          })}
        </div>

        {/* Table */}
        <div style={{ animation: 'stat-in 0.4s ease-out 0.15s both' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 36 }}></th>
                <th>Action</th>
                <th>Resource</th>
                <th>User</th>
                <th>Type</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '48px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>No activity found</td></tr>
              )}
              {paged.map((e, i) => {
                const sc = statusColors[e.status]
                const tc = typeColors[e.resourceType]
                return (
                  <tr key={e.id} style={{ animation: `row-in 0.4s ease-out ${i * 0.03}s both` }}>
                    <td>{typeIcon(e.resourceType)}</td>
                    <td style={{ fontSize: 13, color: '#1c1c1c', fontWeight: 400 }}>{e.action}</td>
                    <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)', maxWidth: 200 }}>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>{e.resource}</span>
                    </td>
                    <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>{e.user}</td>
                    <td>
                      <span style={{ background: tc.bg, color: tc.color, borderRadius: 999, padding: '3px 9px', fontSize: 12, fontWeight: 500 }}>
                        {typeLabel[e.resourceType]}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.dot, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: sc.text, fontWeight: 500 }}>
                          {e.status.charAt(0).toUpperCase() + e.status.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.4)', whiteSpace: 'nowrap' }}>{formatTs(e.timestamp)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <Pagination page={safePage} total={filtered.length} pageSize={PAGE_SIZE} onChange={goPage} />
      </main>
    </PageLayout>
  )
}

function Pagination({ page, total, pageSize, onChange }: { page: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const totalPages = Math.ceil(total / pageSize)
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  return (
    <div className="pagination">
      <button className="pagination-btn" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
      </button>
      {pages.map(p => (
        <button key={p} className={`pagination-page${page === p ? ' active' : ''}`} onClick={() => onChange(p)}>{p}</button>
      ))}
      <button className="pagination-btn" disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
      </button>
      <span className="pagination-info">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}</span>
    </div>
  )
}
