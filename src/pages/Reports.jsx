import { categoryName } from '../i18n/categoryName.js'
import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { filtered, totals, spendingGroups } from '../utils/calculations.js'
import { exportCsv } from '../utils/export.js'
import { day, periodRange } from '../utils/dates.js'
import { number } from '../utils/amounts.js'
import { MonthField } from '../components/common/MonthField.jsx'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { TransactionFilters } from '../components/transactions/TransactionFilters.jsx'
import { FlowChart } from '../components/charts/FlowChart.jsx'
import { Donut } from '../components/charts/Donut.jsx'
import { Empty } from '../components/common/Empty.jsx'
import { CategoryIcon } from '../components/common/CategoryIcon.jsx'
import { payments, periodLabels } from '../data/catalogs.js'

export default function Reports() {
  const { data, balance, format } = useFinance()
  const [filters, setFilters] = useState({ period: 'year' })
  const [month, setMonth] = useState(() => day().slice(0, 7))
  const [reference, setReference] = useState(() => {
    const now = new Date()
    return day(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7)
  })
  const monthTotals = (value) =>
    totals(data.transactions.filter((t) => t.date.startsWith(value + '-')))
  const selected = monthTotals(month)
  const previous = monthTotals(reference)
  const balanceRange = periodRange(filters.period, filters.start, filters.end)
  const rows = filtered(data.transactions, filters, data.categories)
  const summary = totals(rows)
  const groups = spendingGroups(rows, data.categories)
  const bucket = ['week', 'custom'].includes(filters.period) ? 'day' : 'month'
  return (
    <div className="report-page">
      <PageTitle
        title={translate('Rapports')}
        text={translate('Analysez vos mouvements et l’évolution de votre épargne.')}
        actions={
          <>
            <button className="button secondary" onClick={() => window.print()}>
              <Printer size={17} /> {translate('Imprimer / PDF')}
            </button>
            <button
              className="button primary"
              disabled={!rows.length}
              onClick={() => exportCsv(rows, data.categories, data.cards, data.accounts)}
            >
              <Download size={17} /> {translate('Exporter le CSV')}
            </button>
          </>
        }
      />
      <p className="print-only">
        {translate('Période :')} {translate(periodLabels[filters.period] || filters.period)}{' '}
        {filters.period === 'custom' && [filters.start, filters.end].filter(Boolean).join(' – ')}{' '}
        {translate('· Comparaison :')} {month} / {reference}
      </p>
      <section className="panel table-panel report-filters">
        <TransactionFilters filters={filters} categories={data.categories} onChange={setFilters} />
      </section>
      <section className="panel month-summary report-summary">
        <div className="panel-title">
          <h2>{translate('Résumé financier')}</h2>
        </div>
        <dl>
          <div>
            <dt>{translate('Revenus')}</dt>
            <dd>{format(summary.income)}</dd>
          </div>
          <div>
            <dt>{translate('Dépenses')}</dt>
            <dd>{format(summary.expense)}</dd>
          </div>
          <div>
            <dt>{translate('Solde global des comptes')}</dt>
            <dd>{format(balance)}</dd>
          </div>
          <div>
            <dt>{translate('Flux net filtré')}</dt>
            <dd>{format(summary.balance)}</dd>
          </div>
          <div>
            <dt>{translate('Taux d’épargne')}</dt>
            <dd>{data.settings.hideAmounts ? '••••••' : number(summary.saving, 1) + ' %'}</dd>
          </div>
        </dl>
      </section>
      <section className="panel compact-panel">
        <div className="panel-title">
          <h2>{translate('Bilan mensuel et comparaison')}</h2>
        </div>
        <div className="form-grid">
          <MonthField label={translate('Mois du bilan')} value={month} onChange={setMonth} />
          <MonthField
            label={translate('Mois de comparaison')}
            value={reference}
            onChange={setReference}
          />
        </div>
        <dl>
          {[
            [translate('Revenus'), 'income'],
            [translate('Dépenses'), 'expense'],
            [translate('Économies'), 'balance'],
          ].map(([label, key]) => (
            <div className="rate-row" key={key}>
              <dt>{label}</dt>
              <dd>
                {format(selected[key])}{' '}
                <small className="muted">
                  {translate('· écart')} {format(selected[key] - previous[key])}
                </small>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="settings-grid report-grid">
        {[
          ['bars', translate('Tendances des revenus et dépenses')],
          ['balance', translate('Évolution du solde')],
          ['saving', translate('Évolution de l’épargne')],
        ].map(([kind, title]) => (
          <section className="panel chart-panel" key={kind}>
            <div className="panel-title">
              <div>
                <h2>{title}</h2>
                {kind === 'balance' && (
                  <p>
                    {translate('Solde du compte sur la période, toutes catégories et tous types.')}
                  </p>
                )}
              </div>
            </div>
            <FlowChart items={rows} kind={kind} bucket={bucket} balanceRange={balanceRange} />
          </section>
        ))}
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>{translate('Dépenses par catégorie')}</h2>
          </div>
          <Donut items={rows} categories={data.categories} />
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>{translate('Catégories les plus coûteuses')}</h2>
          </div>
          {groups.length ? (
            groups.slice(0, 5).map((c) => (
              <div className="rate-row" key={c.id}>
                <span className="inline">
                  <CategoryIcon category={c} />
                  {categoryName(c)}
                </span>
                <strong>{format(c.value)}</strong>
              </div>
            ))
          ) : (
            <Empty title={translate('Aucune dépense sur cette période')} />
          )}
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>{translate('Répartition par mode de paiement')}</h2>
          </div>
          {payments.map((p) => {
            const stats = totals(rows.filter((t) => t.payment === p))
            return (
              <div className="rate-row" key={p}>
                <span>
                  {translate(p)} <small className="muted">· {stats.count}</small>
                </span>
                <strong>{format(stats.income + stats.expense)}</strong>
              </div>
            )
          })}
        </section>
      </div>
    </div>
  )
}
