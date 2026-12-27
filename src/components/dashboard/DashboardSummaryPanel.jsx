import { translate } from '../../i18n/language.js'
import { Link } from 'react-router-dom'
import { ArrowRight, Landmark } from 'lucide-react'

export function DashboardSummaryPanel({ format, month }) {
  return (
    <section className="panel month-summary dashboard-summary">
      <div className="panel-title">
        <h2>
          <Landmark size={20} /> {translate('Résumé financier mensuel')}
        </h2>
        <Link className="text-link" to="/rapports">
          {translate('Ouvrir les rapports')} <ArrowRight size={16} />
        </Link>
      </div>
      <dl>
        <div>
          <dt>{translate('Revenus')}</dt>
          <dd>{format(month.income)}</dd>
        </div>
        <div>
          <dt>{translate('Dépenses')}</dt>
          <dd>{format(month.expense)}</dd>
        </div>
        <div>
          <dt>{translate('Économies')}</dt>
          <dd>{format(month.balance)}</dd>
        </div>
        <div>
          <dt>{translate('Transactions')}</dt>
          <dd>{month.count}</dd>
        </div>
      </dl>
    </section>
  )
}
