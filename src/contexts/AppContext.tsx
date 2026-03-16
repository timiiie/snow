import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { type Role, can, type Permission } from '../utils/permissions'

/* ── Toast ─────────────────────────────────────────────────── */
export type ToastType = 'success' | 'error' | 'warning' | 'info'
export interface Toast { id: string; type: ToastType; title: string; message?: string }

/* ── Audit ─────────────────────────────────────────────────── */
export type ResourceType = 'document' | 'asset' | 'user' | 'password' | 'settings' | 'system' | 'checklist' | 'location' | 'contact'
export type AuditStatus  = 'success' | 'warning' | 'error'
export interface AuditEntry {
  id: string; action: string; resource: string
  resourceType: ResourceType; user: string; timestamp: Date; status: AuditStatus
}

/* ── Current user ───────────────────────────────────────────── */
export interface CurrentUser { name: string; role: Role; email: string }

/* ── Context ────────────────────────────────────────────────── */
interface AppCtx {
  toasts: Toast[]
  toast: (type: ToastType, title: string, message?: string) => void
  dismissToast: (id: string) => void
  auditLog: AuditEntry[]
  addAudit: (e: Omit<AuditEntry, 'id' | 'timestamp' | 'user'>) => void
  currentUser: CurrentUser
  setCurrentUser: (u: CurrentUser) => void
  can: (p: Permission) => boolean
}
const Ctx = createContext<AppCtx | null>(null)
export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp must be inside AppProvider')
  return c
}

/* ── Seed audit log ─────────────────────────────────────────── */
const _now = new Date()
const ago = (unit: 'min' | 'hr' | 'day', n: number) => {
  const d = new Date(_now)
  if (unit === 'min')  d.setMinutes(d.getMinutes() - n)
  if (unit === 'hr')   d.setHours(d.getHours() - n)
  if (unit === 'day')  d.setDate(d.getDate() - n)
  return d
}
let _aid = 100
const mkA = (action: string, resource: string, resourceType: ResourceType, user: string, timestamp: Date, status: AuditStatus): AuditEntry =>
  ({ id: String(_aid++), action, resource, resourceType, user, timestamp, status })

const SEED_AUDIT: AuditEntry[] = [
  mkA('Published document',        'Network Topology & Infrastructure',  'document', 'Ebitimi Iyoro',   ago('min', 12), 'success'),
  mkA('Added credential',          'GitHub',                             'password', 'Kate Morrison',   ago('min', 34), 'success'),
  mkA('Updated asset',             'APC UPS 1500VA',                     'asset',    'Admin',           ago('hr',  1),  'success'),
  mkA('Status changed to Draft',   'Offloading Checklist – New Staff',   'document', 'Chinaza Ukaegbu', ago('hr',  2),  'warning'),
  mkA('User approved',             'Andi Lane',                          'user',     'Admin',           ago('hr',  3),  'success'),
  mkA('Login',                     'Dashboard',                          'system',   'Admin',           ago('hr',  5),  'success'),
  mkA('Deleted credential',        'Old VPN Access',                     'password', 'Admin',           ago('day', 1),  'error'),
  mkA('Added asset',               'Dell XPS 15 Laptop',                 'asset',    'Admin',           ago('day', 1),  'success'),
  mkA('Access request rejected',   'Drew Cano',                          'user',     'Admin',           ago('day', 2),  'error'),
  mkA('Published document',        'Onboarding Checklist – New Staff',   'document', 'Chinaza Ukaegbu', ago('day', 2),  'success'),
  mkA('Updated credential',        'AWS Console',                        'password', 'Admin',           ago('day', 3),  'success'),
  mkA('Asset status → Maintenance','APC UPS 1500VA',                     'asset',    'Admin',           ago('day', 4),  'warning'),
  mkA('New user added',            'Koray Okumus',                       'user',     'Admin',           ago('day', 5),  'success'),
  mkA('Login attempt failed',      'Dashboard',                          'system',   'Unknown',         ago('day', 6),  'error'),
  mkA('Exported asset list',       'Assets (CSV)',                        'asset',    'Admin',           ago('day', 7),  'success'),
  mkA('Created document',          'Security Policy v2',                 'document', 'Ebitimi Iyoro',   ago('day', 8),  'success'),
  mkA('Added credential',          'Cloudflare',                         'password', 'Admin',           ago('day', 9),  'success'),
  mkA('Asset marked faulty',       'HP LaserJet Pro M428',               'asset',    'Admin',           ago('day', 10), 'warning'),
  mkA('Settings updated',          'Notification preferences',           'settings', 'Admin',           ago('day', 11), 'success'),
  mkA('User access revoked',       'Former Staff Account',               'user',     'Admin',           ago('day', 14), 'success'),
]

/* ── Provider ───────────────────────────────────────────────── */
export function AppProvider({ children }: { children: ReactNode }) {
  const [toasts,      setToasts]      = useState<Toast[]>([])
  const [auditLog,    setAuditLog]    = useState<AuditEntry[]>(SEED_AUDIT)
  const [currentUser, setCurrentUser] = useState<CurrentUser>({
    name: 'Admin', role: 'Administrator', email: 'admin@charterhouselagos.com',
  })

  const toast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, type, title, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4200)
  }, [])

  const dismissToast = useCallback((id: string) =>
    setToasts(prev => prev.filter(t => t.id !== id)), [])

  const addAudit = useCallback((entry: Omit<AuditEntry, 'id' | 'timestamp' | 'user'>) =>
    setAuditLog(prev => [{ ...entry, id: String(_aid++), timestamp: new Date(), user: currentUser.name }, ...prev]),
    [currentUser.name])

  const canDo = useCallback((p: Permission) => can(currentUser.role, p), [currentUser.role])

  return (
    <Ctx.Provider value={{ toasts, toast, dismissToast, auditLog, addAudit, currentUser, setCurrentUser, can: canDo }}>
      {children}
    </Ctx.Provider>
  )
}
