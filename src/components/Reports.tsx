import PageLayout from './PageLayout'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

interface Props { activePage: string; onNavigate: (page: string) => void }

/* ── Dashboard-style trend icons ─────────────────────────── */
function IconTrendUp() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M8.45488 5.60777L14 4L12.6198 9.6061L10.898 7.9532L8.12069 10.8463C8.02641 10.9445 7.89615 11 7.76 11C7.62385 11 7.49359 10.9445 7.39931 10.8463L5.36 8.72199L2.36069 11.8463C2.16946 12.0455 1.85294 12.0519 1.65373 11.8607C1.45453 11.6695 1.44807 11.3529 1.63931 11.1537L4.99931 7.65373C5.09359 7.55552 5.22385 7.5 5.36 7.5C5.49615 7.5 5.62641 7.55552 5.72069 7.65373L7.76 9.77801L10.1766 7.26067L8.45488 5.60777Z" fill="black"/>
    </svg>
  )
}

/* ── Donut chart (SVG circles, Dashboard colour palette) ─── */
function DonutChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  let offset = 0
  const R = 40, C = 2 * Math.PI * R
  const segments = data.map(d => {
    const dash = (d.value / total) * C
    const gap  = C - dash
    const seg  = { ...d, dash, gap, offset }
    offset += dash
    return seg
  })
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ flexShrink: 0 }}>
        <svg width={100} height={100} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={R} fill="none" stroke="rgba(28,28,28,0.06)" strokeWidth={14} />
          {segments.map((s, i) => (
            <circle key={i} cx={50} cy={50} r={R} fill="none"
              stroke={s.color} strokeWidth={14}
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={C / 4 - s.offset}
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          ))}
          <text x={50} y={54} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1c1c1c">{total}</text>
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {data.map(d => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.6)', flex: 1 }}>{d.label}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#1c1c1c' }}>{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Summary mini-stat row ───────────────────────────────── */
function SummaryRow({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(28,28,28,0.06)' }}>
      {items.map(s => (
        <div key={s.label} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1c1c1c' }}>{s.value}</div>
          <div style={{ fontSize: 11, color: 'rgba(28,28,28,0.4)', marginTop: 2 }}>{s.label}</div>
        </div>
      ))}
    </div>
  )
}

/* ── Data ────────────────────────────────────────────────── */
const statCards = [
  { title: 'Total Assets',        value: '8',  change: '4 available · 1 maintenance', up: true  },
  { title: 'Active Users',        value: '5',  change: '2 approved · 1 pending',      up: true  },
  { title: 'Documents',           value: '3',  change: '2 published · 1 draft',       up: false },
  { title: 'Stored Credentials',  value: '8',  change: 'Across 6 categories',         up: true  },
]

const assetStatusData = [
  { name: 'Available',   value: 6, color: '#71DD8C' },
  { name: 'Maintenance', value: 1, color: '#F59E0B' },
  { name: 'Faulty',      value: 1, color: '#EB999A' },
]

const userAccessData = [
  { name: 'Approved',    value: 1, color: '#71DD8C' },
  { name: 'Complete',    value: 1, color: '#7DBBFF' },
  { name: 'In Progress', value: 1, color: '#B1E3FF' },
  { name: 'Pending',     value: 1, color: '#95A4FC' },
  { name: 'Rejected',    value: 1, color: '#EB999A' },
]

const weekActivity = [
  { day: 'Mon', value: 8 },
  { day: 'Tue', value: 14 },
  { day: 'Wed', value: 6 },
  { day: 'Thu', value: 19 },
  { day: 'Fri', value: 11 },
  { day: 'Sat', value: 3 },
  { day: 'Sun', value: 2 },
]

const docStatusData = [
  { label: 'Published',         value: 2, color: '#71DD8C' },
  { label: 'Draft',             value: 1, color: '#F59E0B' },
  { label: 'Awaiting Approval', value: 0, color: '#95A4FC' },
]

const pwCategoryData = [
  { label: 'Development',    value: 2, color: '#1C1C1C' },
  { label: 'Infrastructure', value: 2, color: '#7DBBFF' },
  { label: 'Productivity',   value: 2, color: '#BAEDBD' },
  { label: 'Design',         value: 1, color: '#95A4FC' },
  { label: 'Communication',  value: 1, color: '#B1E3FF' },
]

const assetTable = [
  { name: 'Dell XPS 15 Laptop',   type: 'Laptop',  location: 'Fm Office',       value: '₦1,000,000', status: 'Available',   color: '#71DD8C' },
  { name: 'HP LaserJet Pro M428', type: 'Printer', location: 'Staff Apartment', value: '₦2,500,000', status: 'Available',   color: '#71DD8C' },
  { name: 'Samsung 32" Monitor',  type: 'Monitor', location: 'Boarding House',  value: '₦340,000',   status: 'Available',   color: '#71DD8C' },
  { name: 'APC UPS 1500VA',       type: 'UPS',     location: "Driver's Office", value: '₦950,000',   status: 'Maintenance', color: '#F59E0B' },
]

/* ── Custom tooltip for recharts ─────────────────────────── */
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; fill: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: '6px 12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 12, border: '1px solid rgba(28,28,28,0.06)' }}>
      <span style={{ fontWeight: 500, color: '#1c1c1c' }}>{label}: </span>
      <span style={{ color: 'rgba(28,28,28,0.6)' }}>{payload[0].value}</span>
    </div>
  )
}

export default function Reports({ activePage, onNavigate }: Props) {
  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
      <main className="content">
        <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
          <h2 className="page-title">Reports</h2>
          <span style={{ fontSize: 12, color: 'rgba(28,28,28,0.35)' }}>Last updated Mar 15, 2026</span>
        </div>

        {/* Stat cards — identical pattern to Dashboard */}
        <div className="cards">
          {statCards.map((s, i) => (
            <div key={s.title} className={`card card--${i % 2 === 0 ? 'a' : 'b'}`}
              style={{ animation: `stat-in 0.4s ease-out ${i * 0.07 + 0.05}s both` }}>
              <div className="card-title">{s.title}</div>
              <div className="card-value-row">
                <span className="card-value">{s.value}</span>
                <div className="card-hint">
                  <span style={{ fontSize: 11 }}>{s.change}</span>
                  {s.up ? <IconTrendUp /> : null}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Row 1: Asset Status + Document Status */}
        <div className="dash-row" style={{ animation: 'row-in 0.45s ease-out 0.22s both' }}>
          <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
            <div className="dash-section-title" style={{ marginBottom: 16 }}>Asset Status</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={assetStatusData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke="rgba(28,28,28,0.05)" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(28,28,28,0.35)' }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(28,28,28,0.6)' }} width={72} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(28,28,28,0.04)' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={14}>
                  {assetStatusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
            <div className="dash-section-title" style={{ marginBottom: 16 }}>Document Status</div>
            <DonutChart data={docStatusData} />
          </div>
        </div>

        {/* Row 2: User Access + Password Categories */}
        <div className="dash-row" style={{ animation: 'row-in 0.45s ease-out 0.32s both' }}>
          <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
            <div className="dash-section-title" style={{ marginBottom: 16 }}>User Access Status</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={userAccessData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke="rgba(28,28,28,0.05)" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(28,28,28,0.35)' }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(28,28,28,0.6)' }} width={80} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(28,28,28,0.04)' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={14}>
                  {userAccessData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
            <div className="dash-section-title" style={{ marginBottom: 16 }}>Password Categories</div>
            <DonutChart data={pwCategoryData} />
          </div>
        </div>

        {/* Row 3: Weekly activity (full width) */}
        <div style={{ animation: 'row-in 0.45s ease-out 0.42s both' }}>
          <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
            <div className="dash-section-title" style={{ marginBottom: 12 }}>Activity This Week</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weekActivity} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(28,28,28,0.05)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(28,28,28,0.4)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(28,28,28,0.4)' }} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(28,28,28,0.04)' }} />
                <Bar dataKey="value" fill="#1C1C1C" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
            <SummaryRow items={[
              { label: 'Total events', value: '63' },
              { label: 'Avg per day',  value: '9'  },
              { label: 'Busiest day',  value: 'Thu' },
              { label: 'Errors',       value: '4'  },
            ]} />
          </div>
        </div>

        {/* Row 4: Asset value register table */}
        <div style={{ animation: 'row-in 0.45s ease-out 0.52s both', marginTop: 14 }}>
          <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
            <div className="dash-section-title" style={{ marginBottom: 14 }}>Asset Value Register</div>
            <table className="dash-register-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {assetTable.map(a => (
                  <tr key={a.name}>
                    <td>{a.name}</td>
                    <td style={{ color: 'rgba(28,28,28,0.5)' }}>{a.type}</td>
                    <td style={{ color: 'rgba(28,28,28,0.5)' }}>{a.location}</td>
                    <td style={{ fontWeight: 500 }}>{a.value}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: a.color, flexShrink: 0 }} />
                        <span style={{ color: a.color }}>{a.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </PageLayout>
  )
}
