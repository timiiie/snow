import { useState, useRef } from 'react'
import StatusIndicator from './StatusIndicator'
import PageLayout from './PageLayout'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'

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

const stats = [
  { title: 'Total Documents', value: '32',   change: '+11.01%', up: true  },
  { title: 'Active Assets',   value: '45',   change: '-0.03%',  up: false },
  { title: 'Staff Account',   value: '256',  change: '+15.03%', up: true  },
  { title: 'Asset Value',     value: '₦12M', change: '+6.08%',  up: true  },
]

const revenueData = [
  { month: 'Jan', current:  3500, previous: 14000 },
  { month: 'Feb', current:  7000, previous: 24000 },
  { month: 'Mar', current: 18000, previous: 16000 },
  { month: 'Apr', current: 26000, previous: 28000 },
  { month: 'May', current: 21000, previous: 20000 },
  { month: 'Jun', current: 28000, previous: 12000 },
]

const locations = [
  { label: 'FM Office',       value: '72K' },
  { label: 'Catering Office', value: '39K' },
  { label: 'Boarding House',  value: '25K' },
  { label: 'IT Office',       value: '61K' },
]


const typeData = [
  { name: 'Laptops',  value: 300.56, color: '#1C1C1C' },
  { name: 'Printer',  value: 135.18, color: '#95A4FC' },
  { name: 'Monitors', value: 78.02,  color: '#BAEDBD' },
  { name: 'Desktops', value: 48.96,  color: '#B1E3FF' },
]


function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M9 18L15 12L9 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

const chartSegments = [
  { label: 'Laptops',  pct: '53.4%' },
  { label: 'Printer',  pct: '24.0%' },
  { label: 'Monitors', pct: '13.9%' },
  { label: 'Desktops', pct: '8.7%'  },
]

function seg(delay: number): React.CSSProperties {
  return {
    cursor: 'pointer',
    opacity: 0,
    transformOrigin: '60px 60px',
    animation: `bt-seg 0.65s cubic-bezier(0.34,1.56,0.64,1) ${delay}s forwards`,
  }
}

function pathFill(delay: number, stroke: string): React.CSSProperties {
  return {
    fillOpacity: 0,
    strokeOpacity: 1,
    stroke,
    strokeWidth: 1.5,
    animation: `bt-fill 0.6s ease-out ${delay}s forwards`,
  }
}

function ByTypeChart() {
  const [hovered, setHovered] = useState<{ label: string; pct: string } | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)

  function onMove(e: React.MouseEvent) {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  const cs = (o: React.CSSProperties) => o

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}
      onMouseMove={onMove} onMouseLeave={() => setHovered(null)}>
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bt_g0" x1="119.99" y1="0" x2="79.362" y2="43.0674" gradientUnits="userSpaceOnUse">
            <stop/><stop offset="1"/>
          </linearGradient>
          <linearGradient id="bt_g1" x1="82.8397" y1="0" x2="82.8397" y2="119.967" gradientUnits="userSpaceOnUse">
            <stop/>
            <stop offset="1" stopColor="#1C1C1C" stopOpacity="0.6"/>
            <stop offset="1" stopOpacity="0.6"/>
          </linearGradient>
          <linearGradient id="bt_g2" x1="51.6894" y1="45" x2="27.2884" y2="74.4076" gradientUnits="userSpaceOnUse">
            <stop/><stop offset="1"/>
          </linearGradient>
          <linearGradient id="bt_g3" x1="45.1567" y1="8" x2="32.6506" y2="29.3879" gradientUnits="userSpaceOnUse">
            <stop/><stop offset="1"/>
          </linearGradient>
          <linearGradient id="bt_g4" x1="59.8886" y1="0" x2="49.418" y2="15.3713" gradientUnits="userSpaceOnUse">
            <stop/><stop offset="1"/>
          </linearGradient>
        </defs>

        <mask id="bt_m0" style={cs({ maskType: 'alpha' })} maskUnits="userSpaceOnUse" x="46" y="0" width="74" height="120">
          <path fillRule="evenodd" clipRule="evenodd" d="M46.4832 115.29C46.0477 116.916 47.0329 118.589 48.6858 118.904C52.3467 119.602 56.1256 119.967 59.9899 119.967C93.1269 119.967 119.99 93.1044 119.99 59.9673C119.99 28.5463 95.8373 2.76649 65.0849 0.180577C63.3955 0.0385196 61.9899 1.40452 61.9899 3.09986L61.9899 27.2239C61.9899 28.8042 63.2204 30.0973 64.7808 30.3478C79.0721 32.6415 89.9899 45.0294 89.9899 59.9673C89.9899 76.5358 76.5584 89.9673 59.9899 89.9673C58.737 89.9673 57.502 89.8905 56.2895 89.7413C54.6952 89.5452 53.1317 90.4777 52.716 92.0293L46.4832 115.29Z" fill="url(#bt_g0)"/>
        </mask>
        <g mask="url(#bt_m0)" style={seg(0.35)} onMouseEnter={() => setHovered(chartSegments[0])}>
          <path fillRule="evenodd" clipRule="evenodd" d="M46.4832 115.29C46.0477 116.916 47.0329 118.589 48.6858 118.904C52.3467 119.602 56.1256 119.967 59.9899 119.967C93.1269 119.967 119.99 93.1044 119.99 59.9673C119.99 28.5463 95.8373 2.76649 65.0849 0.180577C63.3955 0.0385196 61.9899 1.40452 61.9899 3.09986L61.9899 27.2239C61.9899 28.8042 63.2204 30.0973 64.7808 30.3478C79.0721 32.6415 89.9899 45.0294 89.9899 59.9673C89.9899 76.5358 76.5584 89.9673 59.9899 89.9673C58.737 89.9673 57.502 89.8905 56.2895 89.7413C54.6952 89.5452 53.1317 90.4777 52.716 92.0293L46.4832 115.29Z" fill="url(#bt_g1)" style={pathFill(0.5, '#1C1C1C')}/>
          <path fillRule="evenodd" clipRule="evenodd" d="M46.4832 115.29C46.0477 116.916 47.0329 118.589 48.6858 118.904C52.3467 119.602 56.1256 119.967 59.9899 119.967C93.1269 119.967 119.99 93.1044 119.99 59.9673C119.99 28.5463 95.8373 2.76649 65.0849 0.180577C63.3955 0.0385196 61.9899 1.40452 61.9899 3.09986L61.9899 27.2239C61.9899 28.8042 63.2204 30.0973 64.7808 30.3478C79.0721 32.6415 89.9899 45.0294 89.9899 59.9673C89.9899 76.5358 76.5584 89.9673 59.9899 89.9673C58.737 89.9673 57.502 89.8905 56.2895 89.7413C54.6952 89.5452 53.1317 90.4777 52.716 92.0293L46.4832 115.29Z" fill="black" style={cs({ mixBlendMode: 'screen', ...pathFill(0.5, 'transparent') })}/>
        </g>

        <mask id="bt_m1" style={cs({ maskType: 'alpha' })} maskUnits="userSpaceOnUse" x="0" y="45" width="51" height="73">
          <path fillRule="evenodd" clipRule="evenodd" d="M0.156738 60.4084C0.156738 56.4754 0.535155 52.6308 1.25757 48.909C1.67934 46.736 3.8901 45.4653 6.02819 46.0382L27.2942 51.7364C29.4206 52.3061 30.6585 54.4875 30.3871 56.6721C30.2351 57.8962 30.1567 59.1431 30.1567 60.4084C30.1567 72.6589 37.4996 83.1944 48.0241 87.8538C50.0102 88.7331 51.2407 90.8716 50.6785 92.9696L44.9691 114.277C44.3927 116.429 42.1629 117.707 40.0642 116.961C16.8087 108.699 0.156738 86.4982 0.156738 60.4084Z" fill="url(#bt_g2)"/>
        </mask>
        <g mask="url(#bt_m1)" style={seg(0.47)} onMouseEnter={() => setHovered(chartSegments[1])}>
          <path fillRule="evenodd" clipRule="evenodd" d="M0.156738 60.4084C0.156738 56.4754 0.535155 52.6308 1.25757 48.909C1.67934 46.736 3.8901 45.4653 6.02819 46.0382L27.2942 51.7364C29.4206 52.3061 30.6585 54.4875 30.3871 56.6721C30.2351 57.8962 30.1567 59.1431 30.1567 60.4084C30.1567 72.6589 37.4996 83.1944 48.0241 87.8538C50.0102 88.7331 51.2407 90.8716 50.6785 92.9696L44.9691 114.277C44.3927 116.429 42.1629 117.707 40.0642 116.961C16.8087 108.699 0.156738 86.4982 0.156738 60.4084Z" fill="#7DBBFF" style={pathFill(0.62, '#7DBBFF')}/>
        </g>

        <mask id="bt_m2" style={cs({ maskType: 'alpha' })} maskUnits="userSpaceOnUse" x="3" y="9" width="41" height="41">
          <path fillRule="evenodd" clipRule="evenodd" d="M32.1631 11.4799C31.055 9.5606 28.5888 8.89734 26.7535 10.1398C16.5786 17.0278 8.63056 26.9569 4.21449 38.6222C3.41526 40.7334 4.69276 43.0113 6.87325 43.5956L28.2718 49.3293C30.3123 49.876 32.401 48.726 33.3202 46.8239C35.3312 42.6627 38.2748 39.0366 41.8797 36.2169C43.6098 34.8638 44.2712 32.4517 43.173 30.5496L32.1631 11.4799Z" fill="url(#bt_g3)"/>
        </mask>
        <g mask="url(#bt_m2)" style={seg(0.59)} onMouseEnter={() => setHovered(chartSegments[2])}>
          <path fillRule="evenodd" clipRule="evenodd" d="M32.1631 11.4799C31.055 9.5606 28.5888 8.89734 26.7535 10.1398C16.5786 17.0278 8.63056 26.9569 4.21449 38.6222C3.41526 40.7334 4.69276 43.0113 6.87325 43.5956L28.2718 49.3293C30.3123 49.876 32.401 48.726 33.3202 46.8239C35.3312 42.6627 38.2748 39.0366 41.8797 36.2169C43.6098 34.8638 44.2712 32.4517 43.173 30.5496L32.1631 11.4799Z" fill="#71DD8C" style={pathFill(0.74, '#71DD8C')}/>
        </g>

        <mask id="bt_m3" style={cs({ maskType: 'alpha' })} maskUnits="userSpaceOnUse" x="32" y="0" width="28" height="32">
          <path fillRule="evenodd" clipRule="evenodd" d="M44.5695 29.9016C45.6285 31.7359 47.9269 32.3975 49.9248 31.6943C51.8354 31.0218 53.8346 30.5372 55.9001 30.2628C58.09 29.9719 59.8886 28.2091 59.8886 26V4C59.8886 1.79086 58.0956 -0.0139506 55.8912 0.131047C48.528 0.615375 41.5276 2.42797 35.1273 5.33149C33.0744 6.26281 32.371 8.77325 33.4982 10.7255L44.5695 29.9016Z" fill="url(#bt_g4)"/>
        </mask>
        <g mask="url(#bt_m3)" style={seg(0.71)} onMouseEnter={() => setHovered(chartSegments[3])}>
          <path fillRule="evenodd" clipRule="evenodd" d="M44.5695 29.9016C45.6285 31.7359 47.9269 32.3975 49.9248 31.6943C51.8354 31.0218 53.8346 30.5372 55.9001 30.2628C58.09 29.9719 59.8886 28.2091 59.8886 26V4C59.8886 1.79086 58.0956 -0.0139506 55.8912 0.131047C48.528 0.615375 41.5276 2.42797 35.1273 5.33149C33.0744 6.26281 32.371 8.77325 33.4982 10.7255L44.5695 29.9016Z" fill="#A0BCE8" style={pathFill(0.86, '#A0BCE8')}/>
        </g>
      </svg>

      {hovered && (
        <div style={{
          position: 'absolute',
          left: pos.x + 14,
          top: pos.y - 12,
          background: 'white',
          borderRadius: 8,
          padding: '5px 10px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          zIndex: 10,
          border: '1px solid rgba(28,28,28,0.06)',
        }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: '#95A4FC', flexShrink: 0, display: 'inline-block' }} />
          <span style={{ fontWeight: 500, color: '#1c1c1c' }}>{hovered.label}</span>
          <span style={{ color: 'rgba(28,28,28,0.4)' }}>{hovered.pct}</span>
        </div>
      )}
    </div>
  )
}

export default function Dashboard({ activePage, onNavigate }: { activePage: string; onNavigate: (page: string) => void }) {
  const [page, setPage] = useState(2)
  const totalPages = 15

  return (
    <PageLayout activePage={activePage} onNavigate={onNavigate}>
    <main className="content">
      <div className="page-header" style={{ animation: 'header-in 0.35s ease-out both' }}>
        <h2 className="page-title">Overview</h2>
        <StatusIndicator status="operational" />
      </div>

      {/* Stat cards */}
      <div className="cards">
        {stats.map((s, i) => (
          <div key={s.title} className={`card card--${i % 2 === 0 ? 'a' : 'b'}`}
            style={{ animation: `stat-in 0.4s ease-out ${i * 0.07 + 0.05}s both` }}>
            <div className="card-title">{s.title}</div>
            <div className="card-value-row">
              <span className="card-value">{s.value}</span>
              <div className="card-hint">
                <span>{s.change}</span>
                {s.up ? <IconTrendUp /> : <IconTrendDown />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue + Asset by Location */}
      <div className="dash-row" style={{ animation: 'row-in 0.45s ease-out 0.22s both' }}>
        <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
          <div className="revenue-header">
            <span className="dash-section-title">Revenue</span>
            <span className="revenue-divider" />
            <span className="revenue-legend-item">
              <span className="revenue-legend-dot" style={{ background: '#1C1C1C' }} />
              Current Week&nbsp;<strong>$58,211</strong>
            </span>
            <span className="revenue-legend-item">
              <span className="revenue-legend-dot" style={{ background: 'transparent', border: '1.5px dashed #aaa', borderRadius: '50%' }} />
              Previous Week&nbsp;<strong>$68,768</strong>
            </span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={revenueData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(0,0,0,0.05)" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'rgba(28,28,28,0.4)' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'rgba(28,28,28,0.4)' }}
                tickFormatter={(v) => v === 0 ? '0' : `${v / 1000}K`}
                ticks={[0, 10000, 20000, 30000]}
                width={38}
              />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 12 }}
                formatter={(value, name) => [
                  `$${Number(value).toLocaleString()}`,
                  name === 'current' ? 'Current Week' : 'Previous Week',
                ]}
              />
              <Line type="monotone" dataKey="current"  stroke="#1C1C1C" strokeWidth={1.5} dot={false} />
              <Line type="monotone" dataKey="previous" stroke="#C0C0C0" strokeWidth={1.5} dot={false} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
          <div className="dash-section-title" style={{ marginBottom: 14 }}>Asset by Location</div>
          <svg width="100%" viewBox="0 0 163 91" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
            <defs>
              <filter id="f0m" x="78" y="60" width="12" height="14" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="1"/><feGaussianBlur stdDeviation="1"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
              <filter id="f1m" x="84" y="59" width="10" height="10" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="1"/><feGaussianBlur stdDeviation="1"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
              <filter id="f2m" x="81" y="60" width="11" height="12" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="1"/><feGaussianBlur stdDeviation="1"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
              <filter id="f3m" x="86" y="64" width="7" height="8" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="1"/><feGaussianBlur stdDeviation="1"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
              <filter id="f4m" x="84" y="65" width="8" height="9" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="1"/><feGaussianBlur stdDeviation="1"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
              <filter id="f5m" x="80" y="63" width="14" height="13" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="1"/><feGaussianBlur stdDeviation="1"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
            </defs>
            <g opacity="0.5" filter="url(#f0m)">
              <path fillRule="evenodd" clipRule="evenodd" d="M83.4437 68.6731C83.4437 68.5775 83.5958 68.4004 83.6839 68.5368C83.7724 68.6731 83.7345 68.8644 83.9114 68.8644C84.088 68.8644 84.4041 68.9324 84.4551 68.8508C84.5051 68.7685 84.7329 68.7003 84.7329 68.5504C84.7329 68.4006 84.7329 65.6159 84.7329 65.5069C84.7329 65.3976 85.1628 65.5069 85.1628 65.3292C85.1628 65.1517 85.1628 63.746 85.1628 63.746C85.1628 63.746 85.4785 63.7192 85.5671 63.6918C85.6557 63.6646 85.9718 63.4869 86.0478 63.5417C86.1236 63.5957 86.2244 63.7874 86.275 63.7188C86.3254 63.6506 86.4521 63.5139 86.5785 63.5139C86.6473 63.5139 86.7604 63.482 86.8658 63.4546C86.8448 63.4145 86.8314 63.3769 86.8314 63.3481C86.8314 63.2325 86.062 63.3711 85.9336 63.4175C85.8053 63.4638 85.3995 63.5328 85.2711 63.4636C85.1429 63.3944 84.3307 63.4636 84.3307 63.4636L84.181 63.3019C84.181 63.3019 82.8555 63.3019 82.7061 63.3019C82.5565 63.3019 82.4493 63.2791 82.3213 63.1872C82.1927 63.0943 82.0649 63.0943 81.915 63.1633C81.7656 63.2327 81.8297 63.0712 81.7228 63.0712C81.6158 63.0712 81.5731 63.1872 81.5731 63.1872L81.4398 63.2248C81.4257 63.3652 81.5409 63.6245 81.6805 63.8282C81.8258 64.0398 82.0026 64.4354 82.0976 64.7698C82.1924 65.1042 82.4645 65.4795 82.5335 65.7323C82.6035 65.9845 82.4833 66.3465 82.5525 66.5102C82.6223 66.6738 82.6661 66.9534 82.7044 67.2334C82.7423 67.5132 82.7612 68.1068 82.995 68.3525C83.0838 68.4459 83.1756 68.5759 83.2605 68.721C83.3645 68.7318 83.4437 68.7453 83.4437 68.6731Z" fill="#A0BCE8"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M83.4437 68.6731C83.4437 68.5775 83.5958 68.4004 83.6839 68.5368C83.7724 68.6731 83.7345 68.8644 83.9114 68.8644C84.088 68.8644 84.4041 68.9324 84.4551 68.8508C84.5051 68.7685 84.7329 68.7003 84.7329 68.5504C84.7329 68.4006 84.7329 65.6159 84.7329 65.5069C84.7329 65.3976 85.1628 65.5069 85.1628 65.3292C85.1628 65.1517 85.1628 63.746 85.1628 63.746C85.1628 63.746 85.4785 63.7192 85.5671 63.6918C85.6557 63.6646 85.9718 63.4869 86.0478 63.5417C86.1236 63.5957 86.2244 63.7874 86.275 63.7188C86.3254 63.6506 86.4521 63.5139 86.5785 63.5139C86.6473 63.5139 86.7604 63.482 86.8658 63.4546C86.8448 63.4145 86.8314 63.3769 86.8314 63.3481C86.8314 63.2325 86.062 63.3711 85.9336 63.4175C85.8053 63.4638 85.3995 63.5328 85.2711 63.4636C85.1429 63.3944 84.3307 63.4636 84.3307 63.4636L84.181 63.3019C84.181 63.3019 82.8555 63.3019 82.7061 63.3019C82.5565 63.3019 82.4493 63.2791 82.3213 63.1872C82.1927 63.0943 82.0649 63.0943 81.915 63.1633C81.7656 63.2327 81.8297 63.0712 81.7228 63.0712C81.6158 63.0712 81.5731 63.1872 81.5731 63.1872L81.4398 63.2248C81.4257 63.3652 81.5409 63.6245 81.6805 63.8282C81.8258 64.0398 82.0026 64.4354 82.0976 64.7698C82.1924 65.1042 82.4645 65.4795 82.5335 65.7323C82.6035 65.9845 82.4833 66.3465 82.5525 66.5102C82.6223 66.6738 82.6661 66.9534 82.7044 67.2334C82.7423 67.5132 82.7612 68.1068 82.995 68.3525C83.0838 68.4459 83.1756 68.5759 83.2605 68.721C83.3645 68.7318 83.4437 68.7453 83.4437 68.6731Z" stroke="white" strokeWidth="0.25"/>
            </g>
            <g opacity="0.5" filter="url(#f1m)">
              <path fillRule="evenodd" clipRule="evenodd" d="M89.1318 62.572L89.0688 62.4227L88.7023 62.4355C88.4621 62.5039 88.4621 62.586 88.4621 62.668C88.4621 62.7494 88.2344 62.9407 88.0702 62.9953C87.9062 63.0499 87.7287 63.4595 87.6277 63.5137C87.5267 63.5683 87.1856 63.4321 87.084 63.4185C87.038 63.4124 86.9545 63.4315 86.866 63.4546C86.9292 63.5747 87.0612 63.7174 87.1096 63.7174C87.1737 63.7174 87.1947 64.2021 87.3444 64.2717C87.4942 64.3407 87.7722 64.502 87.7722 64.5945C87.7722 64.6872 87.9435 64.8023 87.9435 64.941C87.9435 65.0794 88.1126 65.2687 88.2424 65.2638C88.5156 65.2541 88.5439 65.3771 88.5439 65.459C88.5439 65.5406 88.9044 65.459 88.9514 65.5406C88.9952 65.6165 89.351 65.5877 89.4373 65.6384C89.5858 65.4828 89.7984 65.2774 89.8711 65.1723C89.9847 65.009 89.8903 64.7834 89.9847 64.7221C90.0798 64.6604 90.2884 64.3946 90.2128 64.3739C90.1364 64.3537 90.1936 64.1489 90.0796 64.026C89.966 63.9032 90.2128 63.8416 90.1934 63.6167C90.1744 63.3915 90.2314 62.9409 90.1744 62.9003C90.1174 62.8587 89.8517 62.8386 89.6815 62.7155C89.5111 62.5927 89.1318 62.572 89.1318 62.572Z" fill="#A0BCE8"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M89.1318 62.572L89.0688 62.4227L88.7023 62.4355C88.4621 62.5039 88.4621 62.586 88.4621 62.668C88.4621 62.7494 88.2344 62.9407 88.0702 62.9953C87.9062 63.0499 87.7287 63.4595 87.6277 63.5137C87.5267 63.5683 87.1856 63.4321 87.084 63.4185C87.038 63.4124 86.9545 63.4315 86.866 63.4546C86.9292 63.5747 87.0612 63.7174 87.1096 63.7174C87.1737 63.7174 87.1947 64.2021 87.3444 64.2717C87.4942 64.3407 87.7722 64.502 87.7722 64.5945C87.7722 64.6872 87.9435 64.8023 87.9435 64.941C87.9435 65.0794 88.1126 65.2687 88.2424 65.2638C88.5156 65.2541 88.5439 65.3771 88.5439 65.459C88.5439 65.5406 88.9044 65.459 88.9514 65.5406C88.9952 65.6165 89.351 65.5877 89.4373 65.6384C89.5858 65.4828 89.7984 65.2774 89.8711 65.1723C89.9847 65.009 89.8903 64.7834 89.9847 64.7221C90.0798 64.6604 90.2884 64.3946 90.2128 64.3739C90.1364 64.3537 90.1936 64.1489 90.0796 64.026C89.966 63.9032 90.2128 63.8416 90.1934 63.6167C90.1744 63.3915 90.2314 62.9409 90.1744 62.9003C90.1174 62.8587 89.8517 62.8386 89.6815 62.7155C89.5111 62.5927 89.1318 62.572 89.1318 62.572Z" stroke="white" strokeWidth="0.25"/>
            </g>
            <g opacity="0.5" filter="url(#f2m)">
              <path fillRule="evenodd" clipRule="evenodd" d="M88.2424 65.2633C88.1125 65.2683 87.9434 65.079 87.9434 64.9406C87.9434 64.8019 87.7721 64.6868 87.7721 64.5941C87.7721 64.5016 87.4943 64.3403 87.3444 64.2713C87.1946 64.2017 87.1735 63.717 87.1095 63.717C87.0611 63.717 86.9291 63.5742 86.8659 63.4542C86.7605 63.4816 86.6475 63.5135 86.5787 63.5135C86.4523 63.5135 86.3255 63.6502 86.2751 63.7184C86.2245 63.787 86.1237 63.5953 86.0479 63.5413C85.972 63.4865 85.656 63.6642 85.5673 63.6914C85.4789 63.719 85.1629 63.7456 85.1629 63.7456C85.1629 63.7456 85.1629 65.1513 85.1629 65.3288C85.1629 65.5065 84.733 65.3974 84.733 65.5065C84.733 65.5572 84.733 66.1881 84.733 66.8639C84.826 66.9002 84.914 66.9487 84.9354 67.0077C84.986 67.1439 85.0997 67.4446 85.0744 67.5261C85.0492 67.6083 84.9862 67.5537 84.9862 67.6355C84.9862 67.7175 84.9356 67.8404 85.0621 67.8404C85.1881 67.8404 85.4031 67.922 85.4917 67.8126C85.5801 67.7037 85.871 67.4578 85.8838 67.335C85.8962 67.2123 85.9592 66.9396 86.174 67.0899C86.3893 67.2395 86.4021 67.267 86.68 67.267C86.9581 67.267 87.0339 67.253 87.0843 67.0623C87.1351 66.8708 87.0845 66.7211 87.2487 66.7211C87.4131 66.7211 87.6152 66.5569 87.6152 66.4344C87.6152 66.3114 87.691 66.1207 87.7924 66.1207C87.8936 66.1207 88.1081 65.9841 88.1337 65.8472C88.1589 65.7108 88.3359 65.7656 88.3991 65.6837C88.4299 65.6437 88.4913 65.5481 88.5459 65.4607C88.5459 65.4599 88.5443 65.4595 88.5443 65.4595C88.5439 65.3767 88.5156 65.2537 88.2424 65.2633Z" fill="#A0BCE8"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M88.2424 65.2633C88.1125 65.2683 87.9434 65.079 87.9434 64.9406C87.9434 64.8019 87.7721 64.6868 87.7721 64.5941C87.7721 64.5016 87.4943 64.3403 87.3444 64.2713C87.1946 64.2017 87.1735 63.717 87.1095 63.717C87.0611 63.717 86.9291 63.5742 86.8659 63.4542C86.7605 63.4816 86.6475 63.5135 86.5787 63.5135C86.4523 63.5135 86.3255 63.6502 86.2751 63.7184C86.2245 63.787 86.1237 63.5953 86.0479 63.5413C85.972 63.4865 85.656 63.6642 85.5673 63.6914C85.4789 63.719 85.1629 63.7456 85.1629 63.7456C85.1629 63.7456 85.1629 65.1513 85.1629 65.3288C85.1629 65.5065 84.733 65.3974 84.733 65.5065C84.733 65.5572 84.733 66.1881 84.733 66.8639C84.826 66.9002 84.914 66.9487 84.9354 67.0077C84.986 67.1439 85.0997 67.4446 85.0744 67.5261C85.0492 67.6083 84.9862 67.5537 84.9862 67.6355C84.9862 67.7175 84.9356 67.8404 85.0621 67.8404C85.1881 67.8404 85.4031 67.922 85.4917 67.8126C85.5801 67.7037 85.871 67.4578 85.8838 67.335C85.8962 67.2123 85.9592 66.9396 86.174 67.0899C86.3893 67.2395 86.4021 67.267 86.68 67.267C86.9581 67.267 87.0339 67.253 87.0843 67.0623C87.1351 66.8708 87.0845 66.7211 87.2487 66.7211C87.4131 66.7211 87.6152 66.5569 87.6152 66.4344C87.6152 66.3114 87.691 66.1207 87.7924 66.1207C87.8936 66.1207 88.1081 65.9841 88.1337 65.8472C88.1589 65.7108 88.3359 65.7656 88.3991 65.6837C88.4299 65.6437 88.4913 65.5481 88.5459 65.4607C88.5459 65.4599 88.5443 65.4595 88.5443 65.4595C88.5439 65.3767 88.5156 65.2537 88.2424 65.2633Z" stroke="white" strokeWidth="0.25"/>
            </g>
            <g opacity="0.5" filter="url(#f3m)">
              <path fillRule="evenodd" clipRule="evenodd" d="M89.5158 67.3038C89.4103 67.3038 89.2251 67.5793 89.2251 67.6363C89.2251 67.6933 89.3573 68.0551 89.4894 68.0648C89.6219 68.074 89.7184 68.0648 89.7275 67.9599C89.7315 67.9082 89.766 67.866 89.7996 67.8364C89.7892 67.7467 89.7673 67.5549 89.7598 67.4391C89.682 67.3829 89.5841 67.3038 89.5158 67.3038Z" fill="#A0BCE8"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M89.5158 67.3038C89.4103 67.3038 89.2251 67.5793 89.2251 67.6363C89.2251 67.6933 89.3573 68.0551 89.4894 68.0648C89.6219 68.074 89.7184 68.0648 89.7275 67.9599C89.7315 67.9082 89.766 67.866 89.7996 67.8364C89.7892 67.7467 89.7673 67.5549 89.7598 67.4391C89.682 67.3829 89.5841 67.3038 89.5158 67.3038Z" stroke="white" strokeWidth="0.25"/>
            </g>
            <g opacity="0.5" filter="url(#f4m)">
              <path fillRule="evenodd" clipRule="evenodd" d="M88.3609 68.7279C88.3102 68.6184 87.9816 68.8099 87.931 68.9189C87.8806 69.0284 87.6785 69.3283 87.6785 69.3283L87.931 69.7105L88.108 69.7379C88.108 69.7379 88.1586 69.6016 88.2095 69.4922C88.2596 69.3831 88.4873 69.52 88.4873 69.4105C88.4873 69.3009 88.6391 69.1921 88.6391 69.0826C88.6389 68.9734 88.4113 68.8367 88.3609 68.7279Z" fill="#A0BCE8"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M88.3609 68.7279C88.3102 68.6184 87.9816 68.8099 87.931 68.9189C87.8806 69.0284 87.6785 69.3283 87.6785 69.3283L87.931 69.7105L88.108 69.7379C88.108 69.7379 88.1586 69.6016 88.2095 69.4922C88.2596 69.3831 88.4873 69.52 88.4873 69.4105C88.4873 69.3009 88.6391 69.1921 88.6391 69.0826C88.6389 68.9734 88.4113 68.8367 88.3609 68.7279Z" stroke="white" strokeWidth="0.25"/>
            </g>
            <g opacity="0.5" filter="url(#f5m)">
              <path fillRule="evenodd" clipRule="evenodd" d="M89.8053 67.8848C89.8053 67.8848 89.8028 67.8658 89.7997 67.8362C89.7661 67.8658 89.7317 67.908 89.7275 67.9597C89.7184 68.0646 89.622 68.0739 89.4894 68.0646C89.3572 68.0549 89.2251 67.6931 89.2251 67.6361C89.2251 67.5793 89.4103 67.3036 89.5159 67.3036C89.5842 67.3036 89.6821 67.3827 89.7599 67.4389C89.7566 67.3973 89.756 67.3656 89.7577 67.3525C89.7672 67.291 89.8336 66.5847 89.7195 66.5131C89.6059 66.4413 89.4923 65.7248 89.4543 65.653C89.4165 65.5818 88.999 65.6226 88.9516 65.5404C88.9052 65.4602 88.5532 65.5382 88.5456 65.4613C88.491 65.5485 88.4296 65.6443 88.3987 65.6844C88.3356 65.7662 88.1586 65.7114 88.1334 65.8478C88.1078 65.9845 87.8932 66.1213 87.7921 66.1213C87.6907 66.1213 87.6149 66.312 87.6149 66.435C87.6149 66.5575 87.4129 66.7217 87.2484 66.7217C87.0842 66.7217 87.1348 66.8716 87.084 67.0629C87.0338 67.2536 86.958 67.2676 86.6797 67.2676C86.4019 67.2676 86.3889 67.24 86.1736 67.0905C85.9589 66.9402 85.8959 67.2129 85.8834 67.3356C85.8706 67.4584 85.5797 67.7043 85.4913 67.8132C85.4029 67.9226 85.188 67.841 85.0618 67.841C84.9352 67.841 84.9858 67.7181 84.9858 67.6361C84.9858 67.5543 85.049 67.6089 85.074 67.5267C85.0996 67.4452 84.9858 67.1445 84.9351 67.0083C84.9137 66.9491 84.8255 66.9006 84.7327 66.8645C84.7327 67.6385 84.7327 68.4708 84.7327 68.5506C84.7327 68.7007 84.505 68.7687 84.4549 68.851C84.4042 68.9326 84.0879 68.8646 83.9113 68.8646C83.7343 68.8646 83.7723 68.6733 83.6837 68.537C83.5957 68.4008 83.4435 68.5777 83.4435 68.6733C83.4435 68.7455 83.3643 68.7321 83.2604 68.721C83.399 68.9574 83.5197 69.2339 83.5829 69.4583C83.6839 69.8203 83.9302 70.1609 83.9936 70.3723C84.0566 70.5842 84.1264 70.7822 83.9936 70.8023C83.8609 70.8228 83.8609 70.9459 83.9996 71.178C84.1388 71.4096 84.0186 71.5465 84.1388 71.5735C84.2588 71.6009 84.221 71.6824 84.3156 71.6897C84.4107 71.6964 84.4803 71.7987 84.5435 71.8874C84.6063 71.9764 84.7521 71.9764 84.8213 71.8669C84.8909 71.7579 85.1058 71.7238 85.327 71.7238C85.5483 71.7238 85.5041 71.621 85.7189 71.5528C85.9337 71.4852 86.1928 71.4781 86.3762 71.5467C86.5595 71.6145 86.6987 71.5528 86.7871 71.4923C86.8755 71.4305 87.046 71.5877 87.059 71.4305C87.0714 71.2734 87.2484 71.3004 87.4129 71.3004C87.5771 71.3004 87.9752 71.0208 88.2914 70.7002C88.6077 70.3795 89.132 69.6764 89.3091 69.3558C89.4859 69.0353 89.7768 68.762 89.9222 68.6189C90.0305 68.5116 90.0935 68.134 90.1235 67.8589C89.9743 67.8564 89.8053 67.8848 89.8053 67.8848ZM88.4871 69.4102C88.4871 69.5196 88.2596 69.3828 88.2094 69.4918C88.1586 69.6013 88.1078 69.7375 88.1078 69.7375L87.9309 69.7101L87.6783 69.328C87.6783 69.328 87.8803 69.028 87.9309 68.9186C87.9814 68.8096 88.31 68.6183 88.3608 68.7275C88.411 68.8366 88.6385 68.973 88.6385 69.0821C88.6389 69.1917 88.4871 69.3007 88.4871 69.4102Z" fill="#A0BCE8"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M89.8053 67.8848C89.8053 67.8848 89.8028 67.8658 89.7997 67.8362C89.7661 67.8658 89.7317 67.908 89.7275 67.9597C89.7184 68.0646 89.622 68.0739 89.4894 68.0646C89.3572 68.0549 89.2251 67.6931 89.2251 67.6361C89.2251 67.5793 89.4103 67.3036 89.5159 67.3036C89.5842 67.3036 89.6821 67.3827 89.7599 67.4389C89.7566 67.3973 89.756 67.3656 89.7577 67.3525C89.7672 67.291 89.8336 66.5847 89.7195 66.5131C89.6059 66.4413 89.4923 65.7248 89.4543 65.653C89.4165 65.5818 88.999 65.6226 88.9516 65.5404C88.9052 65.4602 88.5532 65.5382 88.5456 65.4613C88.491 65.5485 88.4296 65.6443 88.3987 65.6844C88.3356 65.7662 88.1586 65.7114 88.1334 65.8478C88.1078 65.9845 87.8932 66.1213 87.7921 66.1213C87.6907 66.1213 87.6149 66.312 87.6149 66.435C87.6149 66.5575 87.4129 66.7217 87.2484 66.7217C87.0842 66.7217 87.1348 66.8716 87.084 67.0629C87.0338 67.2536 86.958 67.2676 86.6797 67.2676C86.4019 67.2676 86.3889 67.24 86.1736 67.0905C85.9589 66.9402 85.8959 67.2129 85.8834 67.3356C85.8706 67.4584 85.5797 67.7043 85.4913 67.8132C85.4029 67.9226 85.188 67.841 85.0618 67.841C84.9352 67.841 84.9858 67.7181 84.9858 67.6361C84.9858 67.5543 85.049 67.6089 85.074 67.5267C85.0996 67.4452 84.9858 67.1445 84.9351 67.0083C84.9137 66.9491 84.8255 66.9006 84.7327 66.8645C84.7327 67.6385 84.7327 68.4708 84.7327 68.5506C84.7327 68.7007 84.505 68.7687 84.4549 68.851C84.4042 68.9326 84.0879 68.8646 83.9113 68.8646C83.7343 68.8646 83.7723 68.6733 83.6837 68.537C83.5957 68.4008 83.4435 68.5777 83.4435 68.6733C83.4435 68.7455 83.3643 68.7321 83.2604 68.721C83.399 68.9574 83.5197 69.2339 83.5829 69.4583C83.6839 69.8203 83.9302 70.1609 83.9936 70.3723C84.0566 70.5842 84.1264 70.7822 83.9936 70.8023C83.8609 70.8228 83.8609 70.9459 83.9996 71.178C84.1388 71.4096 84.0186 71.5465 84.1388 71.5735C84.2588 71.6009 84.221 71.6824 84.3156 71.6897C84.4107 71.6964 84.4803 71.7987 84.5435 71.8874C84.6063 71.9764 84.7521 71.9764 84.8213 71.8669C84.8909 71.7579 85.1058 71.7238 85.327 71.7238C85.5483 71.7238 85.5041 71.621 85.7189 71.5528C85.9337 71.4852 86.1928 71.4781 86.3762 71.5467C86.5595 71.6145 86.6987 71.5528 86.7871 71.4923C86.8755 71.4305 87.046 71.5877 87.059 71.4305C87.0714 71.2734 87.2484 71.3004 87.4129 71.3004C87.5771 71.3004 87.9752 71.0208 88.2914 70.7002C88.6077 70.3795 89.132 69.6764 89.3091 69.3558C89.4859 69.0353 89.7768 68.762 89.9222 68.6189C90.0305 68.5116 90.0935 68.134 90.1235 67.8589C89.9743 67.8564 89.8053 67.8848 89.8053 67.8848ZM88.4871 69.4102C88.4871 69.5196 88.2596 69.3828 88.2094 69.4918C88.1586 69.6013 88.1078 69.7375 88.1078 69.7375L87.9309 69.7101L87.6783 69.328C87.6783 69.328 87.8803 69.028 87.9309 68.9186C87.9814 68.8096 88.31 68.6183 88.3608 68.7275C88.411 68.8366 88.6385 68.973 88.6385 69.0821C88.6389 69.1917 88.4871 69.3007 88.4871 69.4102Z" stroke="white" strokeWidth="0.25"/>
            </g>
          </svg>
          <div className="location-list">
            {locations.map(loc => (
              <div key={loc.label} className="location-item">
                <span className="location-name">{loc.label}</span>
                <span className="location-value">{loc.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Asset Register + By Type */}
      <div className="dash-row" style={{ animation: 'row-in 0.45s ease-out 0.32s both' }}>
        <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
          <div className="dash-section-title" style={{ marginBottom: 14 }}>Asset Register</div>
          <table className="dash-register-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['ASOS Ridley High Waist',  '$79.49',  '82',  '$6,518.18'],
                ['Marco Lightweight Shirt', '$128.50', '37',  '$4,754.50'],
                ['Half Sleeve Shirt',       '$39.99',  '64',  '$2,559.36'],
                ['Lightweight Jacket',      '$20.00',  '184', '$3,680.00'],
                ['Marco Shoes',             '$79.49',  '64',  '$1,965.81'],
              ].map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => <td key={j}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="dash-pagination">
            <div className="pagination-pill">
              <button className="pagination-btn" onClick={() => setPage(p => Math.max(1, p - 1))}>
                <ChevronLeft />
              </button>
              <span>{page} / {totalPages}</span>
              <button className="pagination-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>

        <div className="dash-card" style={{ borderRadius: 20, background: '#F9F9FA' }}>
          <div className="dash-section-title" style={{ marginBottom: 12 }}>By Type</div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
            <ByTypeChart />
          </div>
          <div className="type-legend">
            {typeData.map(t => (
              <div key={t.name} className="type-legend-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="type-dot" style={{ background: t.color }} />
                  <span>{t.name}</span>
                </div>
                <span style={{ color: 'rgba(28,28,28,0.6)' }}>${t.value.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
    </PageLayout>
  )
}
