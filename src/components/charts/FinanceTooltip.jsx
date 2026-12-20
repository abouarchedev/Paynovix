import { dateLabel } from '../../utils/dates.js'

export function FinanceTooltip({ active, payload, format, bucket }) {
  if (!active || !payload?.length) return null
  const key = payload[0].payload.key
  const date = dateLabel(
    key,
    bucket === 'day'
      ? { day: 'numeric', month: 'long', year: 'numeric' }
      : { month: 'long', year: 'numeric' },
  )
  return (
    <div className="finance-tooltip">
      <div className="finance-tooltip-date">{date}</div>
      {payload.map((entry) => (
        <div className="finance-tooltip-row" key={entry.dataKey}>
          <span>
            <i style={{ background: entry.color || 'var(--chart-primary)' }} />
            {entry.name}
          </span>
          <strong>{format(entry.value)}</strong>
        </div>
      ))}
    </div>
  )
}
