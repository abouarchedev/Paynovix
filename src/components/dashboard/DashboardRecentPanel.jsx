import { translate } from '../../i18n/language.js'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import { periodLabels } from '../../data/catalogs.js'
import { Empty } from '../common/Empty.jsx'
import { RecentTransactions } from './RecentTransactions.jsx'

export function DashboardRecentPanel({ current, filters, recent, setTransaction }) {
  return (
    <section className="panel recent-panel dashboard-activity">
      <div className="panel-title">
        <div>
          <h2>{translate('Transactions récentes')}</h2>
          <p>
            {translate('Transactions : {count}', { count: current.count })} ·{' '}
            {translate(periodLabels[filters.period])}
          </p>
        </div>
        <Link className="text-link" to="/transactions">
          {translate('Voir tout')} <ArrowRight size={16} />
        </Link>
      </div>
      {recent.length ? (
        <RecentTransactions items={recent} />
      ) : (
        <Empty
          title={translate('Aucune transaction sur cette période')}
          text={translate('Ajoutez un revenu ou une dépense pour suivre vos mouvements.')}
          action={
            <button className="button secondary" onClick={() => setTransaction({})}>
              <Plus size={17} /> {translate('Ajouter un mouvement')}
            </button>
          }
        />
      )}
    </section>
  )
}
