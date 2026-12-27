import { translate } from '../../i18n/language.js'
import { number } from '../../utils/amounts.js'
import { Sparkline } from '../charts/Sparkline.jsx'

export function Stat({
  icon: Icon,
  title,
  amount,
  format,
  detail,
  style,
  change = null,
  trend = [],
  trendLabel,
  action,
}) {
  const changeTone =
    change === 0
      ? 'neutral'
      : (style === 'rose' ? change < 0 : change > 0)
        ? 'positive'
        : 'negative'
  return (
    <article className={'panel stat stat-' + style}>
      <div className="stat-heading">
        <span className="stat-label">{title}</span>
        {action ?? (
          <span className={'stat-icon ' + style}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
      </div>
      <strong className="stat-amount">{format(amount)}</strong>
      <div className="stat-detail">
        {change === null ? (
          <small>{detail}</small>
        ) : (
          <small className="stat-comparison">
            <span className={'stat-change ' + changeTone}>
              {change > 0 ? '+' : ''}
              {number(change, 1)} %
            </span>
            <span>{translate('vs le mois dernier')}</span>
          </small>
        )}
        <Sparkline values={trend} label={trendLabel} />
      </div>
    </article>
  )
}
