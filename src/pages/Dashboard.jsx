import { DashboardRecentPanel } from '../components/dashboard/DashboardRecentPanel.jsx'
import { DashboardBudgetPanel } from '../components/dashboard/DashboardBudgetPanel.jsx'
import { DashboardSummaryPanel } from '../components/dashboard/DashboardSummaryPanel.jsx'
import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  WalletCards,
  Plus,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Globe2,
  Pencil,
  PiggyBank,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { useFinance } from '../hooks/useFinance.js'
import { day, periodRange } from '../utils/dates.js'
import { filtered, totals, budgetUsage, timeSeries } from '../utils/calculations.js'
import { number } from '../utils/amounts.js'
import { defaultDashboardHidden } from '../data/preferences.js'
import { Guide } from '../components/common/Guide.jsx'
import { Period } from '../components/common/Period.jsx'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { OpeningBalanceDialog } from '../components/dashboard/OpeningBalanceDialog.jsx'
import { IconButton } from '../components/common/IconButton.jsx'
import { Stat } from '../components/dashboard/Stat.jsx'
import { DashboardFlow } from '../components/dashboard/DashboardFlow.jsx'
import { periodLabels } from '../data/catalogs.js'

import { VirtualCard } from '../components/cards/VirtualCard.jsx'

import { Donut } from '../components/charts/Donut.jsx'
import { RateList } from '../components/dashboard/RateList.jsx'

export default function Dashboard() {
  const { user } = useAuth()
  const { data, balance, format, setTransaction } = useFinance()
  const [editingOpening, setEditingOpening] = useState(false)
  const [guide, setGuide] = useState(false)
  const [filters, setFilters] = useState({ period: 'month' })
  const privateView = data.settings.hideAmounts
  const shown = (key) => !(data.settings.dashboardHidden ?? defaultDashboardHidden).includes(key)
  const scope = filtered(data.transactions, filters)
  const recent = [...scope]
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        (b.time || '').localeCompare(a.time || '') ||
        b.created.localeCompare(a.created),
    )
    .slice(0, 5)
  const current = totals(scope)
  const month = totals(filtered(data.transactions, { period: 'month' }))
  const budgets = budgetUsage(data)
  const budget = budgets.find((b) => !b.category)
  const defaultTrend = filters.period === 'month'
  const now = new Date()
  const historyStart = day(new Date(now.getFullYear(), now.getMonth() - 5, 1))
  const history = data.transactions.filter((t) => t.date >= historyStart && t.date <= day(now))
  const balanceRange = defaultTrend
    ? [historyStart, day(now)]
    : periodRange(filters.period, filters.start, filters.end, now)
  const trendItems = defaultTrend ? history : scope
  const bucket = ['custom', 'week'].includes(filters.period) ? 'day' : 'month'
  const historySeries = history.length ? timeSeries(history, 'month', true) : []
  const series = defaultTrend ? historySeries : timeSeries(scope, bucket)
  const currentSeries = series.slice(-12)
  const trendLabel = defaultTrend
    ? translate('Six derniers mois')
    : translate(periodLabels[filters.period])
  const sparkLabel =
    series.length > 12 ? trendLabel + translate(' · 12 derniers points') : trendLabel
  const previousDate = new Date()
  previousDate.setMonth(previousDate.getMonth() - 1, 1)
  const previous = totals(
    data.transactions.filter((t) => t.date.startsWith(day(previousDate).slice(0, 7))),
  )
  const relativeChange = (next, old) =>
    !privateView && defaultTrend && old ? ((next - old) / old) * 100 : null
  return (
    <div className="dashboard-page">
      {data.demo && (
        <div className="dashboard-intro">
          <span className="demo-pill">
            <i /> {translate('Données de démonstration')}
          </span>
        </div>
      )}
      <PageTitle
        title={translate('Bonjour, {name} !', {
          name: user.demo ? translate(user.name) : user.name.trim().split(/\s+/)[0],
        })}
        actions={
          <>
            <button className="button secondary" onClick={() => setGuide(true)}>
              {translate('Guide')}
            </button>
            <Period value={filters} onChange={setFilters} />
            <button className="button primary" onClick={() => setTransaction({})}>
              <Plus size={19} /> {translate('Ajouter une transaction')}
            </button>
          </>
        }
      />
      <div className="stat-grid">
        <Stat
          icon={WalletCards}
          title={translate('Solde total')}
          amount={balance}
          format={format}
          detail={translate('Toutes les périodes')}
          style="blue"
          action={
            <IconButton
              icon={Pencil}
              label={translate('Modifier le solde initial')}
              title={translate('Modifier le solde initial')}
              className="stat-edit"
              size={15}
              onClick={() => setEditingOpening(true)}
            />
          }
        />
        <Stat
          icon={TrendingUp}
          title={translate('Total des revenus')}
          amount={current.income}
          format={format}
          detail={translate(periodLabels[filters.period])}
          change={relativeChange(month.income, previous.income)}
          style="green"
          trend={privateView ? [] : currentSeries.map((row) => row.income)}
          trendLabel={translate('Évolution des revenus · {period}', { period: sparkLabel })}
        />
        <Stat
          icon={TrendingDown}
          title={translate('Total des dépenses')}
          amount={current.expense}
          format={format}
          detail={translate(periodLabels[filters.period])}
          change={relativeChange(month.expense, previous.expense)}
          style="rose"
          trend={privateView ? [] : currentSeries.map((row) => row.expense)}
          trendLabel={translate('Évolution des dépenses · {period}', { period: sparkLabel })}
        />
        <Stat
          icon={PiggyBank}
          title={translate('Économies du mois')}
          amount={month.balance}
          format={format}
          detail={
            privateView
              ? translate('Taux d’épargne masqué')
              : translate('{value} % de taux d’épargne', { value: number(month.saving, 1) })
          }
          style="purple"
          trend={privateView ? [] : historySeries.map((row) => row.balance)}
          trendLabel="Épargne mensuelle · Six derniers mois"
        />
      </div>
      <div className="dashboard-grid">
        <DashboardFlow
          items={trendItems}
          fill={defaultTrend}
          bucket={bucket}
          periodLabel={trendLabel}
          balanceRange={balanceRange}
        />
        {shown('card') && (
          <section className="panel virtual-panel">
            <div className="panel-title">
              <div>
                <h2>{translate('Carte principale')}</h2>
              </div>
              <Link
                className="text-link"
                to="/carte"
                aria-label={translate('Personnaliser ma carte')}
              >
                <ArrowUpRight size={19} />
              </Link>
            </div>
            <VirtualCard showBalance />
          </section>
        )}
        {shown('recent') && (
          <div className="dashboard-column">
            <DashboardRecentPanel
              current={current}
              filters={filters}
              recent={recent}
              setTransaction={setTransaction}
            />
          </div>
        )}
        {(shown('budgets') || shown('rates')) && (
          <div className="dashboard-column">
            {shown('budgets') && <DashboardBudgetPanel budget={budget} />}
            {shown('rates') && (
              <section className="panel compact-panel dashboard-rates">
                <div className="panel-title">
                  <h2>{translate('Taux de change')}</h2>
                  <Link
                    className="text-link"
                    to="/convertisseur"
                    aria-label={translate('Ouvrir le convertisseur')}
                  >
                    <Globe2 size={18} />
                  </Link>
                </div>
                <RateList />
              </section>
            )}
          </div>
        )}
        {shown('categories') && (
          <section className="panel compact-panel dashboard-categories">
            <div className="panel-title">
              <h2>{translate('Dépenses par catégorie')}</h2>
            </div>
            <Donut items={scope} categories={data.categories} />
          </section>
        )}
        {shown('summary') && <DashboardSummaryPanel format={format} month={month} />}
      </div>
      {guide && <Guide onClose={() => setGuide(false)} />}
      {editingOpening && <OpeningBalanceDialog onClose={() => setEditingOpening(false)} />}
    </div>
  )
}
