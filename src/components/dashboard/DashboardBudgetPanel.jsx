import { translate } from '../../i18n/language.js'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Empty } from '../common/Empty.jsx'
import { BudgetProgress } from './BudgetProgress.jsx'

export function DashboardBudgetPanel({ budget }) {
  return (
    <section className="panel compact-panel dashboard-budget">
      <div className="panel-title">
        <h2>{translate('Budget mensuel')}</h2>
        <Link className="text-link" to="/budgets" aria-label={translate('Consulter les budgets')}>
          <ArrowUpRight size={19} />
        </Link>
      </div>
      {budget ? (
        <BudgetProgress budget={budget} />
      ) : (
        <Empty
          title={translate('Aucun budget global')}
          action={
            <Link className="text-link" to="/budgets">
              {translate('Définir un budget')} <ArrowRight size={16} />
            </Link>
          }
        />
      )}
    </section>
  )
}
