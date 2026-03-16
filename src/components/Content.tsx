import { useState, useEffect, useRef } from 'react'
import StatusIndicator from './StatusIndicator'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

function IconTrendUp() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M8.45488 5.60777L14 4L12.6198 9.6061L10.898 7.9532L8.12069 10.8463C8.02641 10.9445 7.89615 11 7.76 11C7.62385 11 7.49359 10.9445 7.39931 10.8463L5.36 8.72199L2.36069 11.8463C2.16946 12.0455 1.85294 12.0519 1.65373 11.8607C1.45453 11.6695 1.44807 11.3529 1.63931 11.1537L4.99931 7.65373C5.09359 7.55552 5.22385 7.5 5.36 7.5C5.49615 7.5 5.62641 7.55552 5.72069 7.65373L7.76 9.77801L10.1766 7.26067L8.45488 5.60777Z" fill="black"/>
    </svg>
  )
}

function IconTrendDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M14.3463 3.63931C14.5455 3.83054 14.5519 4.14706 14.3607 4.34627L11.0007 7.84627C10.9064 7.94448 10.7761 8 10.64 8C10.5039 8 10.3736 7.94448 10.2793 7.84627L8.24 5.72199L5.82335 8.23933L7.54513 9.89223L2 11.5L3.38019 5.8939L5.10197 7.5468L7.87931 4.65373C7.97359 4.55552 8.10385 4.5 8.24 4.5C8.37615 4.5 8.50641 4.55552 8.60069 4.65373L10.64 6.77801L13.6393 3.65373C13.8305 3.45453 14.1471 3.44807 14.3463 3.63931Z" fill="black"/>
    </svg>
  )
}

const typeColor: Record<string, string> = {
  Laptop:  '#000000',
  Printer: '#7DBBFF',
  Monitor: '#71DD8C',
  UPS:     '#EB999A',
}

function TypeBadge({ type }: { type: string }) {
  const color = typeColor[type] ?? 'rgba(0,0,0,0.5)'
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{ fontSize: 13, color }}>{type}</span>
    </span>
  )
}

const statusStyle: Record<string, { bg: string; color: string }> = {
  Available:   { bg: 'rgba(34,197,94,0.12)',  color: '#16a34a' },
  Maintenance: { bg: 'rgba(234,179,8,0.12)',  color: '#b45309' },
  Faulty:      { bg: 'rgba(239,68,68,0.12)',  color: '#dc2626' },
}

function StatusBadge({ status }: { status: string }) {
  const s = statusStyle[status] ?? { bg: 'rgba(0,0,0,0.06)', color: '#555' }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
      <span style={{ color: s.color, fontSize: 13 }}>{status}</span>
    </span>
  )
}

function RowMenu({ onDelete }: { onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button className="row-menu-btn" onClick={() => setOpen(o => !o)} aria-label="Row options">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="5" r="1.5" fill="#1C1C1C"/>
          <circle cx="12" cy="12" r="1.5" fill="#1C1C1C"/>
          <circle cx="12" cy="19" r="1.5" fill="#1C1C1C"/>
        </svg>
      </button>
      {open && (
        <div className="row-menu-dropdown">
          <div className="row-menu-divider" />
          <button className="row-menu-item row-menu-item--danger" onClick={() => { setOpen(false); onDelete() }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <polyline points="3 6 5 6 21 6" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 11v6M14 11v6" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

function CardHint({ hint }: { hint: string }) {
  const isUp = hint.startsWith('+')
  return (
    <div className="card-hint">
      <span>{hint}</span>
      {isUp ? <IconTrendUp /> : <IconTrendDown />}
    </div>
  )
}

const cards = [
  { title: 'Total Assets', value: '10', hint: '+11.01%' },
  { title: 'Active Assets', value: '169', hint: '-0.03%' },
  { title: 'Available Asset', value: '256', hint: '+15.03%' },
  { title: 'Maintenance', value: '1', hint: '+6.08%' },
]

interface Asset {
  id: string; name: string; type: string; location: string; value: string; status: string
  purchaseDate?: string       // YYYY-MM-DD
  expectedLifeYears?: number
}

function assetAgeYears(purchaseDate: string): number {
  return (Date.now() - new Date(purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25)
}

const SEED_ASSETS: Asset[] = [
  { id: '#CM9801', name: 'Dell XPS 15 Laptop',   type: 'Laptop',  location: 'Fm Office',       value: '₦1,000,000', status: 'Available',   purchaseDate: '2022-06-15', expectedLifeYears: 4 },
  { id: '#CM9802', name: 'HP LaserJet Pro M428', type: 'Printer', location: 'Staff Apartment', value: '₦2,500,000', status: 'Available',   purchaseDate: '2021-01-20', expectedLifeYears: 5 },
  { id: '#CM9803', name: 'Samsung 32" Monitor',  type: 'Monitor', location: 'Boarding House',  value: '₦340,000',   status: 'Available',   purchaseDate: '2023-09-01', expectedLifeYears: 6 },
  { id: '#CM9804', name: 'APC UPS 1500VA',       type: 'UPS',     location: "Driver's Office", value: '₦950,000',   status: 'Maintenance', purchaseDate: '2019-03-10', expectedLifeYears: 5 },
]

const defaultTypes = ['Laptop', 'Printer', 'Monitor', 'UPS']

function TypeCombobox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [types, setTypes] = useState(defaultTypes)
  const [query, setQuery] = useState(value)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(value)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = types.filter(t => t.toLowerCase().includes(query.toLowerCase()))
  const canCreate = query.trim() && !types.some(t => t.toLowerCase() === query.trim().toLowerCase())

  function select(type: string) {
    setSelected(type)
    setQuery(type)
    setOpen(false)
    onChange(type)
  }

  function create() {
    const newType = query.trim()
    setTypes(prev => [...prev, newType])
    select(newType)
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <input
        className="modal-input"
        placeholder="Select or type a type"
        value={query}
        onChange={e => { setQuery(e.target.value); setSelected(''); setOpen(true) }}
        onFocus={() => setOpen(true)}
        readOnly={false}
      />
      {open && (
        <div className="type-dropdown">
          {filtered.map(t => (
            <button key={t} className={`type-option${selected === t ? ' type-option--active' : ''}`} onMouseDown={() => select(t)}>
              {t}
            </button>
          ))}
          {canCreate && (
            <button className="type-option type-option--create" onMouseDown={create}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Create "{query.trim()}"
            </button>
          )}
          {filtered.length === 0 && !canCreate && (
            <div className="type-empty">No types found</div>
          )}
        </div>
      )}
    </div>
  )
}

interface AddAssetModalProps {
  onClose: () => void
  onAdd: (asset: Omit<Asset, 'id'> & { id: string }) => void
}
function AddAssetModal({ onClose, onAdd }: AddAssetModalProps) {
  const [form, setForm] = useState({ id: '', name: '', type: '', location: '', value: '', status: 'Available', purchaseDate: '', expectedLifeYears: '' })
  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }
  function handleAdd() {
    if (!form.name.trim() || !form.id.trim()) return
    onAdd({
      ...form,
      expectedLifeYears: form.expectedLifeYears ? Number(form.expectedLifeYears) : undefined,
      purchaseDate: form.purchaseDate || undefined,
    })
  }
  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Add Asset</span>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <div className="modal-body">
          <div className="modal-field">
            <label className="modal-label">Asset Name *</label>
            <input className="modal-input" type="text" placeholder="e.g. Dell XPS 15 Laptop" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Asset ID *</label>
              <input className="modal-input" type="text" placeholder="e.g. #CM9805" value={form.id} onChange={e => set('id', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Type</label>
              <TypeCombobox value={form.type} onChange={v => set('type', v)} />
            </div>
          </div>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Location</label>
              <input className="modal-input" type="text" placeholder="e.g. Fm Office" value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Value</label>
              <input className="modal-input" type="text" placeholder="e.g. ₦1,000,000" value={form.value} onChange={e => set('value', e.target.value)} />
            </div>
          </div>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Status</label>
              <select className="modal-input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option>Available</option>
                <option>Maintenance</option>
                <option>Faulty</option>
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Expected Life (years)</label>
              <input className="modal-input" type="number" min="1" max="20" placeholder="e.g. 5" value={form.expectedLifeYears} onChange={e => set('expectedLifeYears', e.target.value)} />
            </div>
          </div>
          <div className="modal-field">
            <label className="modal-label">Purchase Date</label>
            <input className="modal-input" type="date" value={form.purchaseDate} onChange={e => set('purchaseDate', e.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn" style={{background:'transparent',color:'#1c1c1c',border:'1px solid rgba(28,28,28,0.12)'}} onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={handleAdd} style={{ opacity: (!form.name || !form.id) ? 0.45 : 1 }}>Add Asset</button>
        </div>
      </div>
    </div>
  )
}

export default function Content({ activePage, onNavigate }: { activePage: string; onNavigate: (page: string) => void }) {
  const { toast, addAudit } = useApp()
  const [assets, setAssets] = useState<Asset[]>(SEED_ASSETS)
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [checked, setChecked] = useState<Set<string>>(new Set())

  const filtered = assets.filter(a => {
    const q = search.toLowerCase()
    return !q || a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.type.toLowerCase().includes(q)
  })

  const anyChecked = checked.size > 0
  const allChecked = filtered.length > 0 && filtered.every(a => checked.has(a.id))

  function toggleAll() {
    if (allChecked) setChecked(new Set())
    else setChecked(new Set(filtered.map(a => a.id)))
  }
  function toggleRow(id: string) {
    setChecked(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  function handleDelete(id: string) {
    const asset = assets.find(a => a.id === id)
    setAssets(prev => prev.filter(a => a.id !== id))
    setChecked(prev => { const n = new Set(prev); n.delete(id); return n })
    addAudit({ action: 'Deleted asset', resource: asset?.name ?? id, resourceType: 'asset', status: 'error' })
    toast('success', 'Asset deleted', `${asset?.name ?? id} has been removed.`)
  }

  function handleBulkDelete() {
    const count = checked.size
    const names = assets.filter(a => checked.has(a.id)).map(a => a.name)
    setAssets(prev => prev.filter(a => !checked.has(a.id)))
    setChecked(new Set())
    names.forEach(n => addAudit({ action: 'Deleted asset', resource: n, resourceType: 'asset', status: 'error' }))
    toast('success', `${count} asset${count !== 1 ? 's' : ''} deleted`)
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
    <main className="content">
      <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
        <h2 className="page-title">Assets</h2>
        <StatusIndicator status="operational" />
      </div>
      <div className="cards">
        {cards.map((c, i) => (
          <div key={c.title} className={`card card--${i % 2 === 0 ? 'a' : 'b'}`}
            style={{ animation: `stat-in 0.4s ease-out ${i * 0.07 + 0.05}s both` }}>
            <div className="card-title">{c.title}</div>
            <div className="card-value-row">
              <span className="card-value">{c.value}</span>
              <CardHint hint={c.hint} />
            </div>
          </div>
        ))}
      </div>

      <div className="controls" style={{ animation: 'stat-in 0.4s ease-out 0.25s both' }}>
        <div className="searchbox">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input className="searchbox-input" type="text" placeholder="Search Asset or ID" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="buttons">
          {anyChecked ? (<>
            <button className="btn btn-danger" onClick={handleBulkDelete}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden><polyline points="3 6 5 6 21 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M10 11v6M14 11v6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Delete {checked.size > 1 ? `(${checked.size})` : ''}
            </button>
          </>) : (<>
            <button className="btn primary" onClick={() => setShowAddModal(true)}>+ Add Asset</button>
          </>)}
        </div>
      </div>

      <table className="table" style={{ animation: 'stat-in 0.4s ease-out 0.35s both' }}>
        <thead>
          <tr>
            <th><input className="cb" type="checkbox" checked={allChecked} onChange={toggleAll} /></th>
            <th>Asset ID</th>
            <th>Name</th>
            <th>Type</th>
            <th>Location</th>
            <th>Value</th>
            <th>Age</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>No assets found</td></tr>
          )}
          {filtered.map(a => {
            const age = a.purchaseDate ? assetAgeYears(a.purchaseDate) : null
            const overdue = age !== null && a.expectedLifeYears ? age > a.expectedLifeYears : false
            return (
            <tr key={a.id} className={checked.has(a.id) ? 'row-selected' : ''}>
              <td><input className="cb" type="checkbox" checked={checked.has(a.id)} onChange={() => toggleRow(a.id)} /></td>
              <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.5)' }}>{a.id}</td>
              <td style={{ fontSize: 13 }}>{a.name}</td>
              <td><TypeBadge type={a.type} /></td>
              <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>{a.location}</td>
              <td style={{ fontSize: 13 }}>{a.value}</td>
              <td>
                {age !== null ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 12, color: overdue ? '#B45309' : 'rgba(28,28,28,0.6)' }}>{age.toFixed(1)} yr</span>
                    {overdue && (
                      <span title={`Exceeded expected ${a.expectedLifeYears}yr lifespan`}
                        style={{ fontSize: 10, background: '#FEF3C7', color: '#B45309', borderRadius: 4, padding: '1px 5px', fontWeight: 600 }}>
                        ⚠ EOL
                      </span>
                    )}
                  </div>
                ) : <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.3)' }}>—</span>}
              </td>
              <td><StatusBadge status={a.status} /></td>
              <td><RowMenu onDelete={() => handleDelete(a.id)} /></td>
            </tr>
            )
          })}
        </tbody>
      </table>
      {showAddModal && <AddAssetModal onClose={() => setShowAddModal(false)} onAdd={asset => {
        setAssets(prev => [asset, ...prev])
        addAudit({ action: 'Added asset', resource: asset.name, resourceType: 'asset', status: 'success' })
        toast('success', 'Asset added', `${asset.name} has been added.`)
        setShowAddModal(false)
      }} />}
    </main>
    </PageLayout>
  )
}
