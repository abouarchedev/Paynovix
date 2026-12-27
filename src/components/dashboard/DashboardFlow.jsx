import { translate } from '../../i18n/language.js'
import { useState } from 'react'
import { BarChart3, ChartNoAxesCombined } from 'lucide-react'
import { FlowChart } from '../charts/FlowChart.jsx'

export function DashboardFlow({ items, bucket, fill, periodLabel, balanceRange }) {
  const [view, setView] = useState('bars')
  const balance = view === 'balance'

  return (
    <section className="panel chart-panel dashboard-flow">
      <div className="panel-title">
        <div>
          <h2>{balance ? translate('Évolution du solde') : translate('Revenus et dépenses')}</h2>
          <p>
            {balance ? translate('Solde cumulé · ') : ''}
            {periodLabel}
          </p>
        </div>
        <div
          className="chart-view-switch"
          role="group"
          aria-label={translate('Graphique financier')}
        >
          <button type="button" aria-pressed={!balance} onClick={() => setView('bars')}>
            <BarChart3 size={14} aria-hidden="true" /> {translate('Flux')}
          </button>
          <button type="button" aria-pressed={balance} onClick={() => setView('balance')}>
            <ChartNoAxesCombined size={14} aria-hidden="true" /> {translate('Solde')}
          </button>
        </div>
      </div>
      {!balance && (
        <div className="flow-key">
          <span>
            <i /> {translate('Revenus')}
          </span>
          <span>
            <i /> {translate('Dépenses')}
          </span>
        </div>
      )}
      <FlowChart
        items={items}
        fill={fill}
        bucket={bucket}
        kind={view}
        balanceRange={balanceRange}
      />
    </section>
  )
}
