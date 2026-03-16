type Status = 'operational' | 'degraded' | 'outage'

const config: Record<Status, { label: string; color: string; glow: string }> = {
  operational: {
    label: 'Systems Online',
    color: '#22c55e',
    glow: 'rgba(34,197,94,0.4)',
  },
  degraded: {
    label: 'Degraded performance',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.4)',
  },
  outage: {
    label: 'Service disruption',
    color: '#ef4444',
    glow: 'rgba(239,68,68,0.4)',
  },
}

interface Props {
  status?: Status
}

export default function StatusIndicator({ status = 'operational' }: Props) {
  const { label, color, glow } = config[status]

  return (
    <div className="status-indicator">
      <div className="status-beams" style={{ '--beam-color': color, '--beam-glow': glow } as React.CSSProperties}>
        <span className="status-beam status-beam-3" />
        <span className="status-beam status-beam-2" />
        <span className="status-beam status-beam-1" />
        <span className="status-dot" style={{ background: color, boxShadow: `0 0 6px 2px ${glow}` }} />
      </div>
      <span className="status-label" style={{ color: '#000' }}>{label}</span>
    </div>
  )
}
