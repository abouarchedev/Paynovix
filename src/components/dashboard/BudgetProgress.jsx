import { translate } from '../../i18n/language.js'
import { number } from '../../utils/amounts.js'
import { useFinance } from '../../hooks/useFinance.js'

export function BudgetProgress({ budget }) {
  const { data, format } = useFinance()
  if (data.settings.hideAmounts)
    return <p className="muted">{translate('Montants et progression masqués.')}</p>
  const tone = budget.percent > 100 ? 'over' : budget.percent >= 80 ? 'warning' : 'safe'
  return (
    <div className="budget-progress">
      <div className="progress-label">
        <span>{budget.name}</span>
        <strong>{number(budget.percent, 1)} %</strong>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={budget.name}
        aria-valuetext={translate('{value} % du budget utilisé', {
          value: number(budget.percent, 1),
        })}
        aria-valuenow={Math.min(100, Math.round(budget.percent))}
      >
        <i className={tone} style={{ width: Math.min(100, budget.percent) + '%' }} />
      </div>
      <div className="budget-caption">
        <span>
          {format(budget.spent)} / {format(budget.amount)}
        </span>
        <span className={'budget-state ' + tone}>
          {tone === 'over'
            ? translate('Budget dépassé')
            : tone === 'warning'
              ? translate('Seuil de 80 % atteint')
              : translate('Sous contrôle')}
        </span>
      </div>
    </div>
  )
}
