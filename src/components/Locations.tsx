import { useState } from 'react'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

/* ─── Types ──────────────────────────────────────────────── */
interface Location {
  id: number
  name: string
  building: string
  address: string
  floor: string
  description: string
  mapUrl: string
}

/* ─── Seed data ──────────────────────────────────────────── */
let nextId = 6
const SEED: Location[] = [
  { id: 1, name: 'FM Office',       building: 'Main Admin Block',    address: 'Charterhouse Lagos, Lekki', floor: 'Ground Floor', description: 'Primary IT hub. Houses servers, network switches, and main workstations.', mapUrl: '' },
  { id: 2, name: 'Staff Apartment', building: 'Residential Block A', address: 'Charterhouse Lagos, Lekki', floor: '1st Floor',    description: 'Staff housing. HP LaserJet and shared printer stationed here.',           mapUrl: '' },
  { id: 3, name: 'Boarding House',  building: 'Student Residential', address: 'Charterhouse Lagos, Lekki', floor: 'Ground Floor', description: 'Student dormitory. Samsung monitor and shared computing equipment.',       mapUrl: '' },
  { id: 4, name: "Driver's Office", building: 'Service Block',       address: 'Charterhouse Lagos, Lekki', floor: 'Ground Floor', description: 'Transport and logistics office. UPS unit located here.',                  mapUrl: '' },
  { id: 5, name: 'Catering Office', building: 'Hospitality Block',   address: 'Charterhouse Lagos, Lekki', floor: 'Ground Floor', description: 'Kitchen and catering management office.',                                  mapUrl: '' },
]

const emptyForm = (): Omit<Location, 'id'> => ({
  name: '', building: '', address: '', floor: '', description: '', mapUrl: '',
})

/* ─── Icons ──────────────────────────────────────────────── */
function IcoSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
        stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function IcoClose() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" stroke="#1C1C1C" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IcoPlus() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IcoMapPin({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z"
        fill="rgba(255,255,255,0.85)"
      />
      <circle cx="12" cy="9" r="2.5" fill={color} />
    </svg>
  )
}

function IcoEdit() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IcoTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <polyline points="3 6 5 6 21 6" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11v6M14 11v6" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="rgba(28,28,28,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ─── Modal ──────────────────────────────────────────────── */
interface ModalProps {
  initial?: Location | null
  onSave: (data: Omit<Location, 'id'>) => void
  onClose: () => void
}

function LocationModal({ initial, onSave, onClose }: ModalProps) {
  const [form, setForm] = useState<Omit<Location, 'id'>>(
    initial
      ? { name: initial.name, building: initial.building, address: initial.address, floor: initial.floor, description: initial.description, mapUrl: initial.mapUrl }
      : emptyForm()
  )

  function set(k: keyof Omit<Location, 'id'>, v: string) {
    setForm(f => ({ ...f, [k]: v }))
  }

  function handleSave() {
    if (!form.name.trim()) return
    onSave(form)
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ animation: 'modal-in 0.22s cubic-bezier(0.34,1.26,0.64,1) both' }}>
        <div className="modal-header">
          <span className="modal-title">{initial ? 'Edit location' : 'Add location'}</span>
          <button className="modal-close" onClick={onClose}><IcoClose /></button>
        </div>

        <div className="modal-body">
          {/* Name */}
          <div className="modal-field">
            <label className="modal-label">Name *</label>
            <input
              className="modal-input"
              placeholder="e.g. FM Office"
              value={form.name}
              onChange={e => set('name', e.target.value)}
            />
          </div>

          {/* Building */}
          <div className="modal-field">
            <label className="modal-label">Building</label>
            <input
              className="modal-input"
              placeholder="e.g. Main Admin Block"
              value={form.building}
              onChange={e => set('building', e.target.value)}
            />
          </div>

          {/* Address */}
          <div className="modal-field">
            <label className="modal-label">Address</label>
            <input
              className="modal-input"
              placeholder="e.g. Charterhouse Lagos, Lekki"
              value={form.address}
              onChange={e => set('address', e.target.value)}
            />
          </div>

          {/* Floor + Map URL */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Floor</label>
              <input
                className="modal-input"
                placeholder="e.g. Ground Floor"
                value={form.floor}
                onChange={e => set('floor', e.target.value)}
              />
            </div>
            <div className="modal-field">
              <label className="modal-label">Map URL</label>
              <input
                className="modal-input"
                placeholder="Optional Google Maps link"
                value={form.mapUrl}
                onChange={e => set('mapUrl', e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div className="modal-field">
            <label className="modal-label">Description</label>
            <textarea
              className="modal-input"
              placeholder="Brief description of this location..."
              rows={3}
              value={form.description}
              onChange={e => set('description', e.target.value)}
              style={{ resize: 'none', lineHeight: 1.5 }}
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
            style={{ opacity: !form.name.trim() ? 0.45 : 1 }}
          >
            {initial ? 'Save changes' : 'Add location'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Main page ──────────────────────────────────────────── */
interface Props { activePage: string; onNavigate: (page: string) => void }

export default function Locations({ activePage, onNavigate }: Props) {
  const { toast, addAudit, can } = useApp()
  const [locations, setLocations] = useState<Location[]>(SEED)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<null | 'create' | Location>(null)

  /* filter */
  const filtered = locations.filter(loc => {
    const q = search.toLowerCase()
    return (
      !q ||
      loc.name.toLowerCase().includes(q) ||
      loc.building.toLowerCase().includes(q) ||
      loc.address.toLowerCase().includes(q) ||
      loc.description.toLowerCase().includes(q)
    )
  })

  /* CRUD */
  function handleSave(data: Omit<Location, 'id'>) {
    const isEdit = modal !== 'create' && modal !== null
    if (!isEdit) {
      setLocations(prev => [...prev, { id: nextId++, ...data }])
      addAudit({ action: 'Added location', resource: data.name, resourceType: 'location', status: 'success' })
      toast('success', 'Location added', data.name)
    } else if (modal && typeof modal === 'object') {
      setLocations(prev => prev.map(l => l.id === modal.id ? { ...l, ...data } : l))
      addAudit({ action: 'Updated location', resource: data.name, resourceType: 'location', status: 'success' })
      toast('success', 'Location updated', data.name)
    }
    setModal(null)
  }

  function handleDelete(loc: Location) {
    setLocations(prev => prev.filter(l => l.id !== loc.id))
    addAudit({ action: 'Deleted location', resource: loc.name, resourceType: 'location', status: 'error' })
    toast('success', 'Location removed')
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">

        {/* Page header */}
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Locations</h2>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)' }}>
            {locations.length} location{locations.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Controls row */}
        <div className="controls" style={{ animation: 'stat-in 0.4s ease-out 0.1s both' }}>
          <div className="searchbox">
            <IcoSearch />
            <input
              className="searchbox-input"
              type="text"
              placeholder="Search name, building, address or description…"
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
            {can('create') && (
              <button className="btn primary" onClick={() => setModal('create')}>
                <IcoPlus />
                Add Location
              </button>
            )}
          </div>
        </div>

        {/* Locations table */}
        <div style={{ animation: 'stat-in 0.4s ease-out 0.15s both' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Building</th>
                <th>Floor</th>
                <th>Address</th>
                <th>Description</th>
                {(can('edit') || can('delete')) && <th style={{ width: 100 }} />}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>
                    No locations found
                  </td>
                </tr>
              )}
              {filtered.map((loc, i) => (
                <tr key={loc.id} style={{ animation: `row-in 0.45s ease-out ${0.15 + i * 0.04}s both` }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <span style={{ display: 'flex', flexShrink: 0 }}>
                        <IcoMapPin color="rgba(28,28,28,0.35)" />
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1c1c1c' }}>{loc.name}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>{loc.building || '—'}</td>
                  <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>{loc.floor || '—'}</td>
                  <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.55)' }}>{loc.address || '—'}</td>
                  <td style={{ fontSize: 12, color: 'rgba(28,28,28,0.5)', maxWidth: 260 }}>
                    <span style={{
                      display: '-webkit-box', WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.45,
                    }}>
                      {loc.description || '—'}
                    </span>
                    {loc.mapUrl && (
                      <a href={loc.mapUrl} target="_blank" rel="noreferrer"
                        style={{ fontSize: 11, color: '#2563EB', display: 'block', marginTop: 2, textDecoration: 'none' }}
                        onClick={e => e.stopPropagation()}
                      >
                        View map →
                      </a>
                    )}
                  </td>
                  {(can('edit') || can('delete')) && (
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {can('edit') && (
                          <button
                            onClick={() => setModal(loc)}
                            title="Edit location"
                            style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              background: 'rgba(28,28,28,0.05)', border: 'none', borderRadius: 7,
                              padding: '5px 9px', cursor: 'pointer', fontSize: 12,
                              color: 'rgba(28,28,28,0.55)', fontFamily: 'inherit',
                            }}
                          >
                            <IcoEdit /> Edit
                          </button>
                        )}
                        {can('delete') && (
                          <button
                            onClick={() => handleDelete(loc)}
                            title="Delete location"
                            style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              background: 'rgba(239,68,68,0.06)', border: 'none', borderRadius: 7,
                              padding: '5px 9px', cursor: 'pointer', fontSize: 12,
                              color: '#EF4444', fontFamily: 'inherit',
                            }}
                          >
                            <IcoTrash />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </main>

      {/* Create / Edit modal */}
      {modal !== null && (
        <LocationModal
          initial={modal === 'create' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </PageLayout>
  )
}
