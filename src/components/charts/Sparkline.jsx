export function Sparkline({ values, label }) {
  if (values.length < 2) return null
  const low = Math.min(...values)
  const high = Math.max(...values)
  const range = high - low
  const points = values.map((value, index) => {
    const x = 2 + (index / (values.length - 1)) * 64
    const y = range ? 22 - ((value - low) / range) * 19 : 12.5
    return [x, y]
  })
  const [lastX, lastY] = points.at(-1)
  return (
    <svg className="stat-sparkline" viewBox="0 0 70 25" role="img" aria-label={label}>
      <title>{label}</title>
      <polyline
        points={points.map((point) => point.join(',')).join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r="2" fill="currentColor" />
    </svg>
  )
}
