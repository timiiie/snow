import { useState } from 'react'
import { AppProvider, useApp, Toast } from './contexts/AppContext'
import Dashboard    from './components/Dashboard'
import Content      from './components/Content'
import UsersAccess  from './components/UsersAccess'
import Documentation from './components/Documentation'
import Passwords    from './components/Passwords'
import Settings     from './components/Settings'
import Activity     from './components/Activity'
import Reports      from './components/Reports'
import Checklists   from './components/Checklists'
import Locations    from './components/Locations'
import Contacts     from './components/Contacts'

type Page = 'Dashboard' | 'Documentation' | 'Assets' | 'Users & Access' | 'Passwords'
          | 'Settings' | 'Activity' | 'Reports' | 'Checklists' | 'Locations' | 'Contacts'

/* ── Toast icons ────────────────────────────────────────────── */
function ToastIcon({ type }: { type: Toast['type'] }) {
  if (type === 'success') return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#22C55E" opacity="0.15"/><path d="M7 12l4 4 6-7" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  if (type === 'error')   return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#EF4444" opacity="0.15"/><path d="M15 9l-6 6M9 9l6 6" stroke="#DC2626" strokeWidth="2" strokeLinecap="round"/></svg>
  if (type === 'warning') return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill="#F59E0B" opacity="0.15"/><path d="M12 9v4M12 17h.01" stroke="#B45309" strokeWidth="2" strokeLinecap="round"/></svg>
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#3B82F6" opacity="0.15"/><path d="M12 8v4M12 16h.01" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/></svg>
}

const toastBorder: Record<Toast['type'], string> = {
  success: '#22C55E', error: '#EF4444', warning: '#F59E0B', info: '#3B82F6',
}

function ToastContainer() {
  const { toasts, dismissToast } = useApp()
  if (!toasts.length) return null
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'none' }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          display: 'flex', alignItems: 'flex-start', gap: 12,
          background: 'white', borderRadius: 12, padding: '14px 16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          borderLeft: `3px solid ${toastBorder[t.type]}`,
          minWidth: 280, maxWidth: 360,
          animation: 'toast-in 0.3s cubic-bezier(0.34,1.26,0.64,1) both',
          pointerEvents: 'all',
        }}>
          <div style={{ flexShrink: 0, marginTop: 1 }}><ToastIcon type={t.type} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1c1c1c', lineHeight: 1.3 }}>{t.title}</div>
            {t.message && <div style={{ fontSize: 12, color: 'rgba(28,28,28,0.5)', marginTop: 3, lineHeight: 1.4 }}>{t.message}</div>}
          </div>
          <button onClick={() => dismissToast(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'rgba(28,28,28,0.3)', flexShrink: 0, display: 'flex' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>
      ))}
    </div>
  )
}

function AppInner() {
  const [activePage, setActivePage] = useState<Page>('Dashboard')
  const navigate = (page: string) => setActivePage(page as Page)
  const props = { activePage, onNavigate: navigate }

  return (
    <>
      {(() => {
        switch (activePage) {
          case 'Dashboard':      return <Dashboard     {...props} />
          case 'Assets':         return <Content       {...props} />
          case 'Users & Access': return <UsersAccess   {...props} />
          case 'Documentation':  return <Documentation {...props} />
          case 'Passwords':      return <Passwords     {...props} />
          case 'Settings':       return <Settings      {...props} />
          case 'Activity':       return <Activity      {...props} />
          case 'Reports':        return <Reports       {...props} />
          case 'Checklists':     return <Checklists    {...props} />
          case 'Locations':      return <Locations     {...props} />
          case 'Contacts':       return <Contacts      {...props} />
          default:               return <Dashboard     {...props} />
        }
      })()}
      <ToastContainer />
    </>
  )
}

export default function App() {
  return <AppProvider><AppInner /></AppProvider>
}
