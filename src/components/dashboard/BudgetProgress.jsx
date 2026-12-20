import { number } from '../../utils/amounts.js'
import { useFinance } from '../../hooks/useFinance.js'

export function BudgetProgress({ budget }) {
  const { data, format } = useFinance()
  if (data.settings.hideAmounts) return <p className="muted">Montants et progression masqués.</p>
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
        aria-valuetext={number(budget.percent, 1) + ' % du budget utilisé'}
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
            ? 'Budget dépassé'
            : tone === 'warning'
              ? 'Seuil de 80 % atteint'
              : 'Sous contrôle'}
        </span>
      </div>
    </div>
  )
}
