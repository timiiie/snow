import { useState, useRef, useEffect } from 'react'
import StatusIndicator from './StatusIndicator'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

const users = [
  { id: 1, name: 'Kate Morrison',  email: 'kate.morrison@charterhousel...',  date: 'Just now',       status: 'In Progress', avatarBg: '#D4B896', avatarColor: '#7A5C3E' },
  { id: 2, name: 'Aliah Lane',     email: 'aliah.lane@charterhouselagos...', date: '10 minutes ago', status: 'Rejected',    avatarBg: '#B8C9D4', avatarColor: '#3A5A6A' },
  { id: 3, name: 'Andi Lane',      email: 'andi.lane@charterhouselagos...',  date: '2 hours ago',    status: 'Approved',    avatarBg: '#C4B8D4', avatarColor: '#5A3A6A' },
  { id: 4, name: 'Drew Cano',      email: 'drew.cano@charterhouselag0...',   date: 'Yesterday',      status: 'Pending',     avatarBg: '#C44B3A', avatarColor: '#fff'    },
  { id: 5, name: 'Koray Okumus',   email: 'koray.okumuscharterhousel...',    date: 'Feb 2, 2025',    status: 'Complete',    avatarBg: '#8BA0B4', avatarColor: '#fff'    },
]

const statusCfg: Record<string, { color: string }> = {
  'In Progress': { color: '#3B82F6' },
  'Rejected':    { color: 'rgba(28,28,28,0.35)' },
  'Approved':    { color: '#F59E0B' },
  'Pending':     { color: '#38BDF8' },
  'Complete':    { color: '#22C55E' },
}


function IconCalendar() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0 }}>
      <rect x="3" y="4" width="18" height="18" rx="2" stroke="rgba(28,28,28,0.35)" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M16 2v4M8 2v4M3 10h18" stroke="rgba(28,28,28,0.35)" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  )
}

function IconCopy() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0, opacity: 0.4 }}>
      <rect x="9" y="9" width="13" height="13" rx="2" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  )
}

function IconExcel() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M9.5 2V5.5H13L9.5 2Z" fill="white"/>
      <path d="M12.5 5.71V8a.5.5 0 0 0 1 0V5.5a.5.5 0 0 0-.146-.354L9.854 1.646A.5.5 0 0 0 9.5 1.5h-6a1 1 0 0 0-1 1V8a.5.5 0 0 0 1 0V2.5H9.293L12.5 5.71Z" fill="white"/>
      <path d="M9.5 6H13a.5.5 0 0 0 0-1H10V2a.5.5 0 0 0-1 0v3.5a.5.5 0 0 0 .5.5Z" fill="white"/>
      <path d="M11.94 10.94c.355.009.636.213.636.213.086.064.191.099.299.099a.376.376 0 0 0 .255-.1.375.375 0 0 0 .12-.272V10.75a.375.375 0 0 0-.37-.375c-.55-.41-1.235-.428-1.235-.428-.611 0-1.007.339-1.007.339-.433.371-.433.964-.433.964 0 .595.552.916.552.916.24.14.795.287.795.287.652.173.652.286.652.286 0 .162-.09.22-.09.22-.145.093-.418.093-.418.093-.354-.009-.635-.213-.635-.213a.375.375 0 0 0-.51.053.375.375 0 0 0-.115.269v.005a.375.375 0 0 0 .37.375c.55.41 1.249.411 1.249.411.62 0 1.012-.25 1.012-.25.55-.353.55-1.063.55-1.063 0-.623-.566-.96-.566-.96-.252-.15-.83-.303-.83-.303-.6-.16-.6-.246-.6-.246 0-.313.437-.313.437-.313Z" fill="white"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M2.5 13.5v-3a.5.5 0 0 1 .5-.5h1c.621 0 1.06.44 1.06.44.44.44.44 1.06.44 1.06 0 .621-.44 1.06-.44 1.06-.44.44-1.06.44-1.06.44H3.5v.5a.5.5 0 0 1-1 0Zm1.5-1.5h-.5v-1H4c.207 0 .354.146.354.146.146.146.146.354.146.354 0 .207-.146.354-.146.354-.146.146-.354.146-.354.146Z" fill="white"/>
      <path d="M11.25 10.5v3a.5.5 0 0 0 1 0V11H13.5a.5.5 0 0 0 0-1h-1.75a.5.5 0 0 0-.5.5Z" fill="white"/>
      <path d="M13.25 11.75h-1.5a.5.5 0 0 0 0 1h1.5a.5.5 0 0 0 0-1Z" fill="white"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M7.125 14a.5.5 0 0 1-.5-.5v-3a.5.5 0 0 1 .5-.5H8c.828 0 1.414.586 1.414.586C10 11.172 10 12 10 12c0 .828-.586 1.414-.586 1.414C8.828 14 8 14 8 14h-.875Zm.875-1H7.625V11H8c.414 0 .707.293.707.293.293.293.293.707.293.707 0 .414-.293.707-.293.707C8.414 13 8 13 8 13Z" fill="white"/>
    </svg>
  )
}

function IconPdf() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M9.5 2V5.5H13L9.5 2Z" fill="white"/>
      <path d="M12.5 5.71V8a.5.5 0 0 0 1 0V5.5a.5.5 0 0 0-.146-.354L9.854 1.646A.5.5 0 0 0 9.5 1.5h-6a1 1 0 0 0-1 1V8a.5.5 0 0 0 1 0V2.5H9.293L12.5 5.71Z" fill="white"/>
      <path d="M7.5 14H9.25a.5.5 0 0 0 0-1H8v-2.5a.5.5 0 0 0-1 0v3a.5.5 0 0 0 .5.5Z" fill="white"/>
      <path d="M5.1 13.8c.08.106.198.176.33.195.023.003.046.005.07.005a.5.5 0 0 0 .4-.8L3.65 10.2a.5.5 0 0 0-.8 0L.6 13.2a.5.5 0 1 0 .8.6L3.25 11l1.85 2.8Z" fill="white"/>
      <path d="M.6 10.8 3.25 14l2.65-3.2a.5.5 0 1 0-.78-.624L3.25 12.5.73 9.576A.5.5 0 1 0 .6 10.8Z" fill="white"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M2.5 13.5v-3a.5.5 0 0 1 .5-.5h1c.621 0 1.06.44 1.06.44.44.44.44 1.06.44 1.06 0 .621-.44 1.06-.44 1.06-.44.44-1.06.44-1.06.44H3.5v.5a.5.5 0 0 1-1 0Zm1.5-1.5h-.5v-1H4c.207 0 .354.146.354.146.146.146.146.354.146.354 0 .207-.146.354-.146.354-.146.146-.354.146-.354.146Z" fill="white"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M7.125 14a.5.5 0 0 1-.5-.5v-3a.5.5 0 0 1 .5-.5H8c.828 0 1.414.586 1.414.586C10 11.172 10 12 10 12c0 .828-.586 1.414-.586 1.414C8.828 14 8 14 8 14h-.875Zm.875-1H7.625V11H8c.414 0 .707.293.707.293.293.293.293.707.293.707 0 .414-.293.707-.293.707C8.414 13 8 13 8 13Z" fill="white"/>
    </svg>
  )
}

function RowMenu({ onRemove }: { onRemove: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button className="row-menu-btn" onClick={() => setOpen(o => !o)} style={{ opacity: 1 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="5"  cy="12" r="1.5" fill="#1C1C1C"/>
          <circle cx="12" cy="12" r="1.5" fill="#1C1C1C"/>
          <circle cx="19" cy="12" r="1.5" fill="#1C1C1C"/>
        </svg>
      </button>
      {open && (
        <div className="row-menu-dropdown">
          <div className="row-menu-divider" />
          <button className="row-menu-item row-menu-item--danger" onClick={() => { setOpen(false); onRemove() }}>Remove</button>
        </div>
      )}
    </div>
  )
}

const filters = ['All', 'Infrastructure', 'Security', 'Compliance']
type UASort = 'name' | 'email' | 'date' | 'status'
const dateOrder: Record<string, number> = { 'Just now': 0, '10 minutes ago': 1, '2 hours ago': 2, 'Yesterday': 3, 'Feb 2, 2025': 4 }

function SortTh({ label, col, sortKey, sortDir, onSort, style }: {
  label: string; col: UASort; sortKey: UASort | null; sortDir: 'asc' | 'desc'
  onSort: (c: UASort) => void; style?: React.CSSProperties
}) {
  const active = sortKey === col
  return (
    <th onClick={() => onSort(col)} style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap', ...style }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M12 5l-4 6h8L12 5z" fill={active && sortDir === 'asc' ? '#1c1c1c' : 'rgba(28,28,28,0.2)'}/>
          <path d="M12 19l4-6H8l4 6z" fill={active && sortDir === 'desc' ? '#1c1c1c' : 'rgba(28,28,28,0.2)'}/>
        </svg>
      </span>
    </th>
  )
}

export default function UsersAccess({ activePage, onNavigate }: { activePage: string; onNavigate: (page: string) => void }) {
  const { toast, addAudit } = useApp()
  const [userList, setUserList] = useState(users)
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [sortKey, setSortKey] = useState<UASort | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  function handleSort(col: UASort) {
    if (sortKey === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(col); setSortDir('asc') }
  }

  function handleRemove(id: number) {
    const user = userList.find(u => u.id === id)
    setUserList(prev => prev.filter(u => u.id !== id))
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n })
    addAudit({ action: 'Removed user', resource: user?.name ?? 'Unknown', resourceType: 'user', status: 'error' })
    toast('success', 'User removed', `${user?.name ?? 'User'} has been removed.`)
  }

  function handleBulkDelete() {
    const count = selected.size
    const names = userList.filter(u => selected.has(u.id)).map(u => u.name)
    setUserList(prev => prev.filter(u => !selected.has(u.id)))
    setSelected(new Set())
    names.forEach(n => addAudit({ action: 'Removed user', resource: n, resourceType: 'user', status: 'error' }))
    toast('success', `${count} user${count !== 1 ? 's' : ''} removed`)
  }

  const filtered = userList.filter(u => {
    const matchFilter = activeFilter === 'All' || u.status === activeFilter
    const q = search.toLowerCase()
    return matchFilter && (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.status.toLowerCase().includes(q))
  })

  const sorted = [...filtered].sort((a, b) => {
    if (!sortKey) return 0
    let cmp = 0
    if (sortKey === 'name')   cmp = a.name.localeCompare(b.name)
    if (sortKey === 'email')  cmp = a.email.localeCompare(b.email)
    if (sortKey === 'status') cmp = a.status.localeCompare(b.status)
    if (sortKey === 'date')   cmp = (dateOrder[a.date] ?? 99) - (dateOrder[b.date] ?? 99)
    return sortDir === 'asc' ? cmp : -cmp
  })

  const anyChecked = selected.size > 0
  const allChecked = sorted.length > 0 && sorted.every(u => selected.has(u.id))

  function toggleAll() {
    if (allChecked) setSelected(new Set())
    else setSelected(new Set(sorted.map(u => u.id)))
  }
  function toggleRow(id: number) {
    setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
    <main className="content">
      <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
        <h2 className="page-title">User Access</h2>
        <StatusIndicator status="operational" />
      </div>

      {/* Filter tabs */}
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

      {/* Controls row: search + action buttons */}
      <div className="controls" style={{ animation: 'stat-in 0.4s ease-out 0.15s both' }}>
        <div className="searchbox">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
              stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input className="searchbox-input" type="text" placeholder="Search name, email or status" value={search} onChange={e => setSearch(e.target.value)} />
          <kbd className="search-kbd">/</kbd>
        </div>
        <div className="buttons">
          {anyChecked ? (<>
            <button className="btn btn-danger" onClick={handleBulkDelete}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <polyline points="3 6 5 6 21 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 11v6M14 11v6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Remove {selected.size > 1 ? `(${selected.size})` : ''}
            </button>
          </>) : (<>
            <button className="btn primary" onClick={() => toast('info', 'Add User', 'User invitation form coming soon.')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Add User
            </button>
            <button className="btn"><IconExcel />Excel</button>
            <button className="btn"><IconPdf />PDF</button>
          </>)}
        </div>
      </div>

      {/* Table */}
      <div style={{ animation: 'stat-in 0.4s ease-out 0.2s both' }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 40 }}>
                <input className="cb" type="checkbox" checked={allChecked} onChange={toggleAll} />
              </th>
              <SortTh label="Full Name"     col="name"   sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <SortTh label="Email"         col="email"  sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <th>Text</th>
              <SortTh label="Date"          col="date"   sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <SortTh label="Last Activity" col="status" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>No users found</td></tr>
            )}
            {sorted.map((u) => {
              const sc = statusCfg[u.status] ?? { color: '#aaa' }
              return (
                <tr key={u.id} className={selected.has(u.id) ? 'row-selected' : ''}>
                  <td>
                    <input className="cb" type="checkbox" checked={selected.has(u.id)} onChange={() => toggleRow(u.id)} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: u.avatarBg, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 11, fontWeight: 600,
                        color: u.avatarColor, letterSpacing: 0.3,
                      }}>
                        {u.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span style={{ fontSize: 13, color: '#1c1c1c', fontWeight: 400 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'rgba(28,28,28,0.6)', fontSize: 13 }}>{u.email}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#1c1c1c' }}>
                      Copy
                      {u.id === users[users.length - 1].id && <IconCopy />}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(28,28,28,0.7)' }}>
                      <IconCalendar />
                      {u.date}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: sc.color, flexShrink: 0 }} />
                      <span style={{ color: sc.color }}>{u.status}</span>
                    </div>
                  </td>
                  <td><RowMenu onRemove={() => handleRemove(u.id)} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </main>
    </PageLayout>
  )
}
