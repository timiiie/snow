import { useState, useRef, useEffect, useCallback } from 'react'
import { SEARCH_INDEX, SearchResult, SearchResultType } from '../searchData'

/* ── Icons ──────────────────────────────────────────────────── */
function IconMenu() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M3.125 16.25C2.95921 16.25 2.80029 16.1842 2.68303 16.067C2.56584 15.9497 2.5 15.7908 2.5 15.625V4.375C2.5 4.20921 2.56584 4.05029 2.68303 3.93303C2.80029 3.81584 2.95921 3.75 3.125 3.75H6.875V16.25H3.125Z" fill="#1C1C1C" fillOpacity="0.1"/>
      <path d="M6.25 3.75V16.25C6.25 16.5952 6.52982 16.875 6.875 16.875C7.22018 16.875 7.5 16.5952 7.5 16.25V3.75C7.5 3.40482 7.22018 3.125 6.875 3.125C6.52982 3.125 6.25 3.40482 6.25 3.75Z" fill="#1C1C1C"/>
      <path d="M16.875 3.125H3.125C2.60733 3.125 2.24121 3.49121 2.24121 3.49121C1.875 3.85723 1.875 4.375 1.875 4.375V15.625C1.875 16.1427 2.24072 16.5083 2.24121 16.5088C2.60733 16.8749 3.125 16.875 3.125 16.875H16.875C17.3928 16.875 17.7588 16.5088 17.7588 16.5088C18.125 16.1427 18.125 15.625 18.125 15.625V4.375C18.125 3.85723 17.7588 3.49121 17.7588 3.49121C17.3927 3.12509 16.875 3.125 16.875 3.125ZM3.125 4.375H16.875V15.625H3.125V4.375Z" fill="#1C1C1C"/>
      <path d="M2.5 6.875H4.375C4.72018 6.875 5 6.59518 5 6.25C5 5.90482 4.72018 5.625 4.375 5.625H2.5C2.15482 5.625 1.875 5.90482 1.875 6.25C1.875 6.59518 2.15482 6.875 2.5 6.875Z" fill="#1C1C1C"/>
      <path d="M2.5 9.375H4.375C4.72018 9.375 5 9.09518 5 8.75C5 8.40482 4.72018 8.125 4.375 8.125H2.5C2.15482 8.125 1.875 8.40482 1.875 8.75C1.875 9.09518 2.15482 9.375 2.5 9.375Z" fill="#1C1C1C"/>
      <path d="M2.5 11.875H4.375C4.72018 11.875 5 11.5952 5 11.25C5 10.9048 4.72018 10.625 4.375 10.625H2.5C2.15482 10.625 1.875 10.9048 1.875 11.25C1.875 11.5952 2.15482 11.875 2.5 11.875Z" fill="#1C1C1C"/>
    </svg>
  )
}

function IconSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#1C1C1C" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

function IconBell() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4.39062 8.12499C4.38956 7.38406 4.53513 6.65019 4.81894 5.96576C5.10275 5.28128 5.51917 4.65976 6.04407 4.13691C6.56912 3.61407 7.19244 3.20025 7.87802 2.9193C8.56375 2.63839 9.29816 2.49587 10.0391 2.49999C13.1328 2.52345 15.6093 5.09375 15.6093 8.19529V8.74999C15.6093 11.5469 16.1953 13.1719 16.7109 14.0625C16.7657 14.1574 16.7946 14.2649 16.7946 14.3745C16.7948 14.484 16.7661 14.5916 16.7115 14.6865C16.6569 14.7815 16.5783 14.8604 16.4837 14.9155C16.3889 14.9705 16.2813 14.9996 16.1719 15H3.82819C3.71863 14.9996 3.61105 14.9705 3.51645 14.9155C3.42169 14.8604 3.34311 14.7815 3.28848 14.6865C3.23386 14.5916 3.20517 14.484 3.20532 14.3745C3.20547 14.2649 3.23431 14.1574 3.28909 14.0625C3.80469 13.1719 4.39062 11.5469 4.39062 8.74999V8.12499Z" fill="#1C1C1C" fillOpacity="0.1"/>
      <path d="M10 1.875C7.41 1.875 5.015 3.49 4.242 5.966C3.762 7.498 4.391 8.125 4.391 8.125V8.75C4.391 11.547 3.805 13.172 3.289 14.063C3.119 14.356 3.205 14.745 3.516 14.916C3.614 14.97 3.719 15 3.828 15H16.172C16.281 15 16.389 14.97 16.484 14.916C16.778 14.745 16.795 14.356 16.711 14.063C16.195 13.172 15.609 11.547 15.609 8.75V8.195C15.609 5.094 13.133 2.524 10.039 2.5L10 1.875Z" fill="#1C1C1C" fillOpacity="0"/>
      <path d="M13.125 15.625C13.125 16.92 12.21 17.835 12.21 17.835C11.294 18.75 10 18.75 10 18.75C8.706 18.75 7.79 17.835 7.79 17.835C6.875 16.92 6.875 15.625 6.875 15.625" stroke="#1C1C1C" strokeWidth="1.25" strokeLinecap="round"/>
    </svg>
  )
}

function IconClock() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7.5" stroke="#1C1C1C" strokeWidth="1.25" fill="none" opacity="0.15"/>
      <circle cx="10" cy="10" r="7.5" stroke="#1C1C1C" strokeWidth="1.25" fill="none"/>
      <path d="M10 6.25V10L12.5 12.5" stroke="#1C1C1C" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

/* ── Type icons ─────────────────────────────────────────────── */
function TypeIcon({ type }: { type: SearchResultType }) {
  const s: React.CSSProperties = { flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 8 }
  if (type === 'user') return (
    <span style={{ ...s, background: '#EBF5FF' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="#3B82F6" strokeWidth="1.8"/><path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke="#3B82F6" strokeWidth="1.8" strokeLinecap="round"/></svg>
    </span>
  )
  if (type === 'asset') return (
    <span style={{ ...s, background: '#F0FDF4' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke="#16A34A" strokeWidth="1.8"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round"/></svg>
    </span>
  )
  if (type === 'document') return (
    <span style={{ ...s, background: '#FFF7ED' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 2v6h6M8 13h8M8 17h5" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round"/></svg>
    </span>
  )
  if (type === 'password') return (
    <span style={{ ...s, background: '#FDF4FF' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="#9333EA" strokeWidth="1.8"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="#9333EA" strokeWidth="1.8" strokeLinecap="round"/></svg>
    </span>
  )
  // page
  return (
    <span style={{ ...s, background: 'rgba(28,28,28,0.05)' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" stroke="#1C1C1C" strokeWidth="1.8" strokeOpacity="0.5"/><path d="M7 8h10M7 12h7M7 16h5" stroke="#1C1C1C" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.5"/></svg>
    </span>
  )
}

const GROUP_LABELS: Record<SearchResultType, string> = {
  page: 'Pages',
  user: 'Users & Access',
  asset: 'Assets',
  document: 'Documentation',
  password: 'Passwords',
}
const GROUP_ORDER: SearchResultType[] = ['page', 'document', 'user', 'asset', 'password']

/* ── Component ──────────────────────────────────────────────── */
interface Props {
  onNavigate: (page: string) => void
}

export default function Header({ onNavigate }: Props) {
  const [query, setQuery]         = useState('')
  const [open, setOpen]           = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const inputRef  = useRef<HTMLInputElement>(null)
  const wrapRef   = useRef<HTMLDivElement>(null)

  /* close on outside click */
  useEffect(() => {
    function h(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false); setActiveIdx(-1)
      }
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  /* ⌘K shortcut */
  useEffect(() => {
    function h(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [])

  /* search */
  const q = query.trim().toLowerCase()
  const results: SearchResult[] = q.length < 1 ? [] : SEARCH_INDEX.filter(r =>
    r.title.toLowerCase().includes(q) ||
    r.subtitle.toLowerCase().includes(q) ||
    r.meta.toLowerCase().includes(q) ||
    r.page.toLowerCase().includes(q)
  )

  /* group */
  const groups = GROUP_ORDER.map(type => ({
    type,
    label: GROUP_LABELS[type],
    items: results.filter(r => r.type === type),
  })).filter(g => g.items.length > 0)

  const flat = groups.flatMap(g => g.items)

  /* keyboard nav */
  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, flat.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)) }
    if (e.key === 'Enter' && activeIdx >= 0 && flat[activeIdx]) {
      navigate(flat[activeIdx])
    }
    if (e.key === 'Escape') { setOpen(false); setActiveIdx(-1); inputRef.current?.blur() }
  }, [flat, activeIdx])

  function navigate(r: SearchResult) {
    onNavigate(r.page)
    setQuery('')
    setOpen(false)
    setActiveIdx(-1)
    inputRef.current?.blur()
  }

  let flatIdx = 0

  return (
    <header className="header">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ width: 28, display: 'flex', alignItems: 'center' }}>
          <IconMenu />
        </div>
        <div className="breadcrumb">Dashboards</div>
      </div>

      <div className="header-right">
        {/* Global search */}
        <div ref={wrapRef} style={{ position: 'relative' }}>
          <div
            className="search"
            style={{ width: open ? 320 : 220, transition: 'width 0.2s ease', background: open ? 'white' : undefined, border: open ? '1px solid rgba(28,28,28,0.12)' : '1px solid transparent' }}
          >
            <IconSearch />
            <input
              ref={inputRef}
              className="search-input"
              type="text"
              placeholder="Search everything…"
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); setActiveIdx(-1) }}
              onFocus={() => setOpen(true)}
              onKeyDown={handleKey}
              autoComplete="off"
            />
            <kbd className="search-kbd" style={{ opacity: open ? 0 : 1, transition: 'opacity 0.15s' }}>⌘K</kbd>
          </div>

          {/* Dropdown */}
          {open && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              width: 360, background: 'white',
              border: '1px solid rgba(28,28,28,0.08)',
              borderRadius: 14,
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              zIndex: 999,
              overflow: 'hidden',
              animation: 'modal-in 0.18s cubic-bezier(0.34,1.26,0.64,1) both',
            }}>
              {q.length === 0 ? (
                /* Empty state: show all pages as quick links */
                <div style={{ padding: '10px 6px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.35)', textTransform: 'uppercase', letterSpacing: 0.6, padding: '4px 12px 8px' }}>Quick navigation</div>
                  {SEARCH_INDEX.filter(r => r.type === 'page').map(r => (
                    <button key={r.id} className="gs-row" onClick={() => navigate(r)}>
                      <TypeIcon type={r.type} />
                      <div className="gs-text">
                        <span className="gs-title">{r.title}</span>
                        <span className="gs-sub">{r.subtitle}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : results.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'rgba(28,28,28,0.35)', fontSize: 13 }}>
                  No results for <strong style={{ color: '#1c1c1c' }}>"{query}"</strong>
                </div>
              ) : (
                <div style={{ padding: '6px 6px', maxHeight: 420, overflowY: 'auto' }}>
                  {groups.map(group => (
                    <div key={group.type}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(28,28,28,0.35)', textTransform: 'uppercase', letterSpacing: 0.6, padding: '8px 12px 4px' }}>
                        {group.label}
                      </div>
                      {group.items.map(r => {
                        const idx = flatIdx++
                        const isActive = activeIdx === idx
                        return (
                          <button
                            key={r.id}
                            className="gs-row"
                            style={{ background: isActive ? 'rgba(28,28,28,0.05)' : undefined }}
                            onMouseEnter={() => setActiveIdx(idx)}
                            onClick={() => navigate(r)}
                          >
                            <TypeIcon type={r.type} />
                            <div className="gs-text">
                              <span className="gs-title">{highlight(r.title, q)}</span>
                              <span className="gs-sub">{r.subtitle}</span>
                            </div>
                            <span className="gs-meta">{r.meta}</span>
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ borderTop: '1px solid rgba(28,28,28,0.06)', padding: '8px 14px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'rgba(28,28,28,0.3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <kbd style={{ background: 'rgba(28,28,28,0.06)', borderRadius: 4, padding: '1px 5px', fontSize: 10 }}>↑↓</kbd> navigate
                </span>
                <span style={{ fontSize: 11, color: 'rgba(28,28,28,0.3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <kbd style={{ background: 'rgba(28,28,28,0.06)', borderRadius: 4, padding: '1px 5px', fontSize: 10 }}>↵</kbd> open
                </span>
                <span style={{ fontSize: 11, color: 'rgba(28,28,28,0.3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <kbd style={{ background: 'rgba(28,28,28,0.06)', borderRadius: 4, padding: '1px 5px', fontSize: 10 }}>esc</kbd> close
                </span>
              </div>
            </div>
          )}
        </div>

        <button className="icon-btn" aria-label="Clock"><IconClock /></button>
        <button className="icon-btn" aria-label="Notifications"><IconBell /></button>
      </div>
    </header>
  )
}

/* highlight matching text */
function highlight(text: string, q: string): React.ReactNode {
  if (!q) return text
  const idx = text.toLowerCase().indexOf(q)
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: 'rgba(149,164,252,0.3)', borderRadius: 3, padding: '0 1px' }}>{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}
