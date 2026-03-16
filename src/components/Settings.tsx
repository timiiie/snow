import { useState } from 'react'
import PageLayout from './PageLayout'
import { useApp } from '../contexts/AppContext'

interface Props { activePage: string; onNavigate: (page: string) => void }

const AVATAR_BG = '#D4B896'
const AVATAR_COLOR = '#7A5C3E'

export default function Settings({ activePage, onNavigate }: Props) {
  const { toast, addAudit } = useApp()

  /* Profile */
  const [profile, setProfile] = useState({ name: 'Admin', email: 'admin@charterhouselagos.com', role: 'Administrator', department: 'IT Operations' })
  const [profileDraft, setProfileDraft] = useState(profile)

  /* Notifications */
  const [notifs, setNotifs] = useState({
    docStatusChange:  true,
    newUser:          true,
    assetMaintenance: true,
    loginAlert:       true,
    weeklyReport:     false,
    credentialExpiry: true,
  })

  /* Security */
  const [sessionTimeout, setSessionTimeout] = useState('30')
  const [twoFA, setTwoFA] = useState(false)

  /* Appearance */
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable')
  const [dateFormat, setDateFormat] = useState('MMM D, YYYY')

  function saveProfile() {
    setProfile(profileDraft)
    addAudit({ action: 'Updated profile settings', resource: profileDraft.name, resourceType: 'settings', status: 'success' })
    toast('success', 'Profile updated', 'Your profile information has been saved.')
  }

  function saveNotifications() {
    addAudit({ action: 'Updated notification preferences', resource: 'Notification settings', resourceType: 'settings', status: 'success' })
    toast('success', 'Preferences saved', 'Notification settings updated.')
  }

  function saveSecurity() {
    addAudit({ action: 'Updated security settings', resource: 'Security preferences', resourceType: 'settings', status: 'success' })
    toast('success', 'Security settings saved')
  }

  function handlePasswordChange() {
    toast('info', 'Password reset email sent', 'Check admin@charterhouselagos.com for instructions.')
  }

  const Section = ({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) => (
    <div style={{ background: 'white', borderRadius: 14, border: '1px solid rgba(28,28,28,0.07)', overflow: 'hidden', marginBottom: 16 }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(28,28,28,0.06)' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1c1c1c' }}>{title}</div>
        {description && <div style={{ fontSize: 12, color: 'rgba(28,28,28,0.45)', marginTop: 3 }}>{description}</div>}
      </div>
      <div style={{ padding: '20px 24px' }}>{children}</div>
    </div>
  )

  const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, marginBottom: 20 }}>
      <div style={{ minWidth: 200 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#1c1c1c' }}>{label}</div>
        {hint && <div style={{ fontSize: 12, color: 'rgba(28,28,28,0.4)', marginTop: 2, lineHeight: 1.5 }}>{hint}</div>}
      </div>
      <div style={{ flex: 1, maxWidth: 340 }}>{children}</div>
    </div>
  )

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      style={{
        width: 44, height: 24, borderRadius: 999, border: 'none', cursor: 'pointer', padding: 3,
        background: checked ? '#1c1c1c' : 'rgba(28,28,28,0.12)',
        transition: 'background 0.2s', display: 'flex', alignItems: 'center',
      }}
    >
      <span style={{
        width: 18, height: 18, borderRadius: '50%', background: 'white',
        transform: checked ? 'translateX(20px)' : 'translateX(0)',
        transition: 'transform 0.2s', display: 'block', flexShrink: 0,
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      }} />
    </button>
  )

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Settings</h2>
        </div>

        <div style={{ maxWidth: 720 }}>

          {/* Profile */}
          <div style={{ animation: 'stat-in 0.4s ease-out 0.05s both' }}>
            <Section title="Profile" description="Your personal information and role details.">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', background: AVATAR_BG,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 700, color: AVATAR_COLOR, flexShrink: 0,
                }}>
                  {profileDraft.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#1c1c1c' }}>{profileDraft.name}</div>
                  <span style={{
                    display: 'inline-block', marginTop: 4,
                    background: 'rgba(28,28,28,0.06)', color: 'rgba(28,28,28,0.6)',
                    borderRadius: 999, padding: '2px 10px', fontSize: 12, fontWeight: 500,
                  }}>
                    {profileDraft.role}
                  </span>
                </div>
              </div>

              <Field label="Full name">
                <input className="modal-input" value={profileDraft.name}
                  onChange={e => setProfileDraft(p => ({ ...p, name: e.target.value }))} />
              </Field>
              <Field label="Email address">
                <input className="modal-input" type="email" value={profileDraft.email}
                  onChange={e => setProfileDraft(p => ({ ...p, email: e.target.value }))} />
              </Field>
              <Field label="Department">
                <input className="modal-input" value={profileDraft.department}
                  onChange={e => setProfileDraft(p => ({ ...p, department: e.target.value }))} />
              </Field>
              <Field label="Role">
                <select className="modal-input" value={profileDraft.role}
                  onChange={e => setProfileDraft(p => ({ ...p, role: e.target.value }))} style={{ cursor: 'pointer' }}>
                  <option>Administrator</option>
                  <option>Editor</option>
                  <option>Viewer</option>
                </select>
              </Field>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)' }}
                  onClick={() => setProfileDraft(profile)}>Discard</button>
                <button className="btn primary" onClick={saveProfile}>Save profile</button>
              </div>
            </Section>
          </div>

          {/* Appearance */}
          <div style={{ animation: 'stat-in 0.4s ease-out 0.1s both' }}>
            <Section title="Appearance" description="Adjust how the interface looks and feels.">
              <Field label="Display density" hint="Controls spacing throughout the app.">
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['comfortable', 'compact'] as const).map(d => (
                    <button key={d} onClick={() => setDensity(d)} style={{
                      flex: 1, padding: '10px 0', borderRadius: 10, cursor: 'pointer', fontSize: 13,
                      fontFamily: 'inherit', fontWeight: density === d ? 600 : 400,
                      border: `1.5px solid ${density === d ? '#1c1c1c' : 'rgba(28,28,28,0.12)'}`,
                      background: density === d ? '#1c1c1c' : 'white',
                      color: density === d ? 'white' : 'rgba(28,28,28,0.6)',
                      transition: 'all 0.15s',
                    }}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Date format">
                <select className="modal-input" value={dateFormat}
                  onChange={e => setDateFormat(e.target.value)} style={{ cursor: 'pointer' }}>
                  <option>MMM D, YYYY</option>
                  <option>DD/MM/YYYY</option>
                  <option>MM/DD/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </Field>
              <Field label="Dark mode" hint="Coming soon — theme switcher is in development.">
                <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)', fontStyle: 'italic' }}>Coming soon</span>
              </Field>
            </Section>
          </div>

          {/* Notifications */}
          <div style={{ animation: 'stat-in 0.4s ease-out 0.15s both' }}>
            <Section title="Notifications" description="Choose what you'd like to be notified about.">
              {([
                ['docStatusChange',  'Document status changes',   'When a doc is published, drafted, or submitted for approval'],
                ['newUser',          'New user requests',         'When someone requests access to the system'],
                ['assetMaintenance', 'Asset maintenance alerts',  'When an asset is flagged for maintenance or goes faulty'],
                ['loginAlert',       'Login alerts',              'Notify on new logins or failed login attempts'],
                ['weeklyReport',     'Weekly summary report',     'Receive a weekly digest of activity across the system'],
                ['credentialExpiry', 'Credential expiry warnings','Alert before stored passwords become stale (>90 days)'],
              ] as [keyof typeof notifs, string, string][]).map(([key, label, hint]) => (
                <Field key={key} label={label} hint={hint}>
                  <Toggle checked={notifs[key]} onChange={() => setNotifs(n => ({ ...n, [key]: !n[key] }))} />
                </Field>
              ))}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn primary" onClick={saveNotifications}>Save preferences</button>
              </div>
            </Section>
          </div>

          {/* Security */}
          <div style={{ animation: 'stat-in 0.4s ease-out 0.2s both' }}>
            <Section title="Security" description="Manage your account security and access.">
              <Field label="Two-factor authentication" hint="Add an extra layer of security to your account.">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Toggle checked={twoFA} onChange={() => {
                    setTwoFA(v => !v)
                    toast('info', twoFA ? '2FA disabled' : '2FA enabled', twoFA ? undefined : 'Your account is now more secure.')
                  }} />
                  <span style={{ fontSize: 12, color: twoFA ? '#16A34A' : 'rgba(28,28,28,0.4)', fontWeight: 500 }}>
                    {twoFA ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </Field>
              <Field label="Session timeout" hint="Auto-logout after inactivity.">
                <select className="modal-input" value={sessionTimeout}
                  onChange={e => setSessionTimeout(e.target.value)} style={{ cursor: 'pointer' }}>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="240">4 hours</option>
                  <option value="0">Never</option>
                </select>
              </Field>
              <Field label="Password">
                <button className="btn" style={{ background: 'transparent', color: '#1c1c1c', border: '1px solid rgba(28,28,28,0.12)', fontSize: 13 }}
                  onClick={handlePasswordChange}>
                  Send reset email
                </button>
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn primary" onClick={saveSecurity}>Save security settings</button>
              </div>
            </Section>
          </div>

          {/* About */}
          <div style={{ animation: 'stat-in 0.4s ease-out 0.25s both' }}>
            <Section title="About">
              {[
                ['Application', 'Charterhouse Lagos IT Dashboard'],
                ['Version', '1.0.0-beta'],
                ['Environment', 'Production'],
                ['Last updated', 'Mar 15, 2026'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid rgba(28,28,28,0.05)' }}>
                  <span style={{ fontSize: 13, color: 'rgba(28,28,28,0.45)' }}>{k}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#1c1c1c' }}>{v}</span>
                </div>
              ))}
            </Section>
          </div>

        </div>
      </main>
    </PageLayout>
  )
}
