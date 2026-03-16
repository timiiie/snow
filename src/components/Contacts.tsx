import { useState } from 'react'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

/* ── Types ───────────────────────────────────────────────── */
interface Contact {
  id: number
  name: string
  email: string
  phone: string
  department: string
  title: string
  avatarBg: string
  avatarColor: string
}

/* ── Seed data ────────────────────────────────────────────── */
let nextId = 6
const SEED: Contact[] = [
  { id: 1, name: 'Kate Morrison',  email: 'kate.morrison@charterhouselagos.com',  phone: '+234 801 234 5678', department: 'IT',         title: 'Systems Administrator', avatarBg: '#D4B896', avatarColor: '#7A5C3E' },
  { id: 2, name: 'Aliah Lane',     email: 'aliah.lane@charterhouselagos.com',     phone: '+234 802 345 6789', department: 'Finance',     title: 'Finance Manager',       avatarBg: '#B8C9D4', avatarColor: '#3A5A6A' },
  { id: 3, name: 'Andi Lane',      email: 'andi.lane@charterhouselagos.com',      phone: '+234 803 456 7890', department: 'Operations',  title: 'Operations Lead',       avatarBg: '#C4B8D4', avatarColor: '#5A3A6A' },
  { id: 4, name: 'Drew Cano',      email: 'drew.cano@charterhouselagos.com',      phone: '+234 804 567 8901', department: 'Academics',   title: 'Academic Coordinator',  avatarBg: '#C44B3A', avatarColor: '#fff'    },
  { id: 5, name: 'Koray Okumus',   email: 'koray.okumus@charterhouselagos.com',   phone: '+234 805 678 9012', department: 'Management',  title: 'Deputy Principal',      avatarBg: '#8BA0B4', avatarColor: '#fff'    },
]

const emptyForm = (): Omit<Contact, 'id' | 'avatarBg' | 'avatarColor'> => ({
  name: '', email: '', phone: '', department: '', title: '',
})

/* ── Avatar colours for new contacts ─────────────────────── */
const AVATAR_COLORS: [string, string][] = [
  ['#D4B896', '#7A5C3E'], ['#B8C9D4', '#3A5A6A'], ['#C4B8D4', '#5A3A6A'],
  ['#C44B3A', '#fff'],    ['#8BA0B4', '#fff'],    ['#A8D4B0', '#2E6B3E'],
  ['#F4C8A0', '#7A4A1E'], ['#BCC4E8', '#2A3A7A'],
]
const pickAvatar = (i: number) => AVATAR_COLORS[i % AVATAR_COLORS.length]

/* ── Initials helper ──────────────────────────────────────── */
function initials(name: string) {
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?'
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/* ── Icons ────────────────────────────────────────────────── */
function IcoSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
        stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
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

function IcoPencil() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="rgba(28,28,28,0.55)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="rgba(28,28,28,0.55)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IcoTrash() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <polyline points="3 6 5 6 21 6" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 11v6M14 11v6" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IcoEnvelope() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0 }}>
      <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke="rgba(28,28,28,0.35)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <polyline points="22,6 12,13 2,6" stroke="rgba(28,28,28,0.35)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IcoPhone() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0 }}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.86 19.86 0 0 1 3.08 4.18 2 2 0 0 1 5.07 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L9.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z" stroke="rgba(28,28,28,0.35)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

/* ── Contact modal ────────────────────────────────────────── */
type FormData = Omit<Contact, 'id' | 'avatarBg' | 'avatarColor'>

interface ModalProps {
  initial?: Contact | null
  onSave: (data: FormData) => void
  onClose: () => void
}

function ContactModal({ initial, onSave, onClose }: ModalProps) {
  const [form, setForm] = useState<FormData>(
    initial
      ? { name: initial.name, email: initial.email, phone: initial.phone, department: initial.department, title: initial.title }
      : emptyForm()
  )

  function set(k: keyof FormData, v: string) {
    setForm(f => ({ ...f, [k]: v }))
  }

  function handleSave() {
    if (!form.name.trim() || !form.email.trim()) return
    onSave(form)
  }

  const isEdit = !!initial
  const canSubmit = form.name.trim() !== '' && form.email.trim() !== ''

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ animation: 'modal-in 0.22s cubic-bezier(0.34,1.26,0.64,1) both' }}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit contact' : 'New contact'}</span>
          <button className="modal-close" onClick={onClose}><IcoClose /></button>
        </div>

        <div className="modal-body">
          {/* Name + Department */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Full Name *</label>
              <input
                className="modal-input"
                placeholder="e.g. Jane Smith"
                value={form.name}
                onChange={e => set('name', e.target.value)}
              />
            </div>
            <div className="modal-field">
              <label className="modal-label">Department</label>
              <input
                className="modal-input"
                placeholder="e.g. IT"
                value={form.department}
                onChange={e => set('department', e.target.value)}
              />
            </div>
          </div>

          {/* Email */}
          <div className="modal-field">
            <label className="modal-label">Email *</label>
            <input
              className="modal-input"
              type="email"
              placeholder="name@charterhouselagos.com"
              value={form.email}
              onChange={e => set('email', e.target.value)}
            />
          </div>

          {/* Phone + Title */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Phone</label>
              <input
                className="modal-input"
                placeholder="+234 800 000 0000"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
              />
            </div>
            <div className="modal-field">
              <label className="modal-label">Job Title</label>
              <input
                className="modal-input"
                placeholder="e.g. Systems Administrator"
                value={form.title}
                onChange={e => set('title', e.target.value)}
              />
            </div>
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
            style={{ opacity: canSubmit ? 1 : 0.45 }}
          >
            {isEdit ? 'Save changes' : 'Add contact'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Main page ────────────────────────────────────────────── */
interface Props { activePage: string; onNavigate: (page: string) => void }

export default function Contacts({ activePage, onNavigate }: Props) {
  const { toast, addAudit, can } = useApp()
  const [contacts, setContacts] = useState<Contact[]>(SEED)
  const [search, setSearch]     = useState('')
  const [modal, setModal]       = useState<null | 'create' | Contact>(null)

  /* filter */
  const q = search.toLowerCase()
  const filtered = contacts.filter(c =>
    !q ||
    c.name.toLowerCase().includes(q) ||
    c.email.toLowerCase().includes(q) ||
    c.department.toLowerCase().includes(q) ||
    c.title.toLowerCase().includes(q)
  )

  /* CRUD */
  function handleSave(data: FormData) {
    const isEdit = modal !== 'create' && modal !== null

    if (!isEdit) {
      const [avatarBg, avatarColor] = pickAvatar(contacts.length)
      const newContact: Contact = { id: nextId++, ...data, avatarBg, avatarColor }
      setContacts(prev => [newContact, ...prev])
      addAudit({ action: 'Added contact', resource: data.name, resourceType: 'contact', status: 'success' })
      toast('success', 'Contact added', data.name)
    } else if (modal && typeof modal === 'object') {
      setContacts(prev => prev.map(c => c.id === modal.id ? { ...c, ...data } : c))
      addAudit({ action: 'Updated contact', resource: data.name, resourceType: 'contact', status: 'success' })
      toast('success', 'Contact updated', data.name)
    }
    setModal(null)
  }

  function handleDelete(id: number) {
    const contact = contacts.find(c => c.id === id)
    setContacts(prev => prev.filter(c => c.id !== id))
    addAudit({ action: 'Deleted contact', resource: contact?.name ?? 'Unknown', resourceType: 'contact', status: 'error' })
    toast('success', 'Contact deleted', contact?.name)
  }

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">

        {/* Page header */}
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Contacts</h2>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)' }}>
            {contacts.length} contact{contacts.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Controls row */}
        <div className="controls" style={{ animation: 'stat-in 0.4s ease-out 0.1s both' }}>
          <div className="searchbox">
            <IcoSearch />
            <input
              className="searchbox-input"
              type="text"
              placeholder="Search name, email, department or title…"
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
            {can('edit') && (
              <button className="btn primary" onClick={() => setModal('create')}>
                <IcoPlus />
                Add Contact
              </button>
            )}
          </div>
        </div>

        {/* Contacts table */}
        <div style={{ animation: 'stat-in 0.4s ease-out 0.15s both' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Job Title</th>
                <th>Email</th>
                <th>Phone</th>
                {(can('edit') || can('delete')) && <th style={{ width: 100 }} />}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>
                    No contacts found
                  </td>
                </tr>
              )}
              {filtered.map((c, i) => (
                <tr key={c.id} style={{ animation: `row-in 0.45s ease-out ${0.15 + i * 0.04}s both` }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                        background: c.avatarBg, color: c.avatarColor,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 600, letterSpacing: 0.5,
                      }}>
                        {initials(c.name)}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1c1c1c' }}>{c.name}</span>
                    </div>
                  </td>
                  <td>
                    {c.department && (
                      <span style={{
                        background: 'rgba(28,28,28,0.06)', borderRadius: 999,
                        padding: '3px 10px', fontSize: 12, color: 'rgba(28,28,28,0.55)', fontWeight: 500,
                      }}>
                        {c.department}
                      </span>
                    )}
                  </td>
                  <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>{c.title || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>
                      <IcoEnvelope />
                      {c.email}
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: 'rgba(28,28,28,0.6)' }}>
                    {c.phone ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <IcoPhone />
                        {c.phone}
                      </div>
                    ) : '—'}
                  </td>
                  {(can('edit') || can('delete')) && (
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {can('edit') && (
                          <button
                            onClick={() => setModal(c)}
                            title="Edit contact"
                            style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              background: 'rgba(28,28,28,0.05)', border: 'none', borderRadius: 7,
                              padding: '5px 9px', cursor: 'pointer', fontSize: 12,
                              color: 'rgba(28,28,28,0.55)', fontFamily: 'inherit',
                            }}
                          >
                            <IcoPencil /> Edit
                          </button>
                        )}
                        {can('delete') && (
                          <button
                            onClick={() => handleDelete(c.id)}
                            title="Delete contact"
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
        <ContactModal
          initial={modal === 'create' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </PageLayout>
  )
}
