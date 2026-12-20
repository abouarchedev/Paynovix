import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  WalletCards,
  Plus,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  CalendarDays,
  Globe2,
  Landmark,
  Pencil,
  PiggyBank,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { useFinance } from '../hooks/useFinance.js'
import { dateLabel, day, periodRange } from '../utils/dates.js'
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
import { Empty } from '../components/common/Empty.jsx'
import { RecentTransactions } from '../components/dashboard/RecentTransactions.jsx'
import { VirtualCard } from '../components/cards/VirtualCard.jsx'
import { BudgetProgress } from '../components/dashboard/BudgetProgress.jsx'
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
  const trendLabel = defaultTrend ? 'Six derniers mois' : periodLabels[filters.period]
  const sparkLabel = series.length > 12 ? trendLabel + ' · 12 derniers points' : trendLabel
  const previousDate = new Date()
  previousDate.setMonth(previousDate.getMonth() - 1, 1)
  const previous = totals(
    data.transactions.filter((t) => t.date.startsWith(day(previousDate).slice(0, 7))),
  )
  const relativeChange = (next, old) =>
    !privateView && defaultTrend && old ? ((next - old) / old) * 100 : null
  return (
    <div className="dashboard-page">
      <div className="dashboard-intro">
        <span>
          <CalendarDays size={15} />{' '}
          {dateLabel(day(), { day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
        {data.demo && (
          <span className="demo-pill">
            <i /> Données de démonstration
          </span>
        )}
      </div>
      <PageTitle
        title={'Bonjour, ' + user.name.trim().split(/\s+/)[0] + ' !'}
        actions={
          <>
            <button className="button secondary" onClick={() => setGuide(true)}>
              Guide
            </button>
            <Period value={filters} onChange={setFilters} />
            <button className="button primary" onClick={() => setTransaction({})}>
              <Plus size={19} /> Ajouter une transaction
            </button>
          </>
        }
      />
      <div className="stat-grid">
        <Stat
          icon={WalletCards}
          title="Solde total"
          amount={balance}
          format={format}
          detail="Toutes les périodes"
          style="blue"
          action={
            <IconButton
              icon={Pencil}
              label="Modifier le solde initial"
              title="Modifier le solde initial"
              className="stat-edit"
              size={15}
              onClick={() => setEditingOpening(true)}
            />
          }
        />
        <Stat
          icon={TrendingUp}
          title="Total des revenus"
          amount={current.income}
          format={format}
          detail={periodLabels[filters.period]}
          change={relativeChange(month.income, previous.income)}
          style="green"
          trend={privateView ? [] : currentSeries.map((row) => row.income)}
          trendLabel={'Évolution des revenus · ' + sparkLabel}
        />
        <Stat
          icon={TrendingDown}
          title="Total des dépenses"
          amount={current.expense}
          format={format}
          detail={periodLabels[filters.period]}
          change={relativeChange(month.expense, previous.expense)}
          style="rose"
          trend={privateView ? [] : currentSeries.map((row) => row.expense)}
          trendLabel={'Évolution des dépenses · ' + sparkLabel}
        />
        <Stat
          icon={PiggyBank}
          title="Économies du mois"
          amount={month.balance}
          format={format}
          detail={
            privateView ? 'Taux d’épargne masqué' : number(month.saving, 1) + ' % de taux d’épargne'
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
                <h2>Carte principale</h2>
              </div>
              <Link className="text-link" to="/carte" aria-label="Personnaliser ma carte">
                <ArrowUpRight size={19} />
              </Link>
            </div>
            <VirtualCard showBalance />
          </section>
        )}
        {shown('recent') && (
          <div className="dashboard-column">
            <section className="panel recent-panel dashboard-activity">
              <div className="panel-title">
                <div>
                  <h2>Transactions récentes</h2>
                  <p>
                    {current.count} transaction{current.count !== 1 ? 's' : ''} ·{' '}
                    {periodLabels[filters.period]}
                  </p>
                </div>
                <Link className="text-link" to="/transactions">
                  Voir tout <ArrowRight size={16} />
                </Link>
              </div>
              {recent.length ? (
                <RecentTransactions items={recent} />
              ) : (
                <Empty
                  title="Aucune transaction sur cette période"
                  text="Ajoutez un revenu ou une dépense pour suivre vos mouvements."
                  action={
                    <button className="button secondary" onClick={() => setTransaction({})}>
                      <Plus size={17} /> Ajouter un mouvement
                    </button>
                  }
                />
              )}
            </section>
          </div>
        )}
        {(shown('budgets') || shown('rates')) && (
          <div className="dashboard-column">
            {shown('budgets') && (
              <section className="panel compact-panel dashboard-budget">
                <div className="panel-title">
                  <h2>Budget mensuel</h2>
                  <Link className="text-link" to="/budgets" aria-label="Consulter les budgets">
                    <ArrowUpRight size={19} />
                  </Link>
                </div>
                {budget ? (
                  <BudgetProgress budget={budget} />
                ) : (
                  <Empty
                    title="Aucun budget global"
                    action={
                      <Link className="text-link" to="/budgets">
                        Définir un budget <ArrowRight size={16} />
                      </Link>
                    }
                  />
                )}
              </section>
            )}
            {shown('rates') && (
              <section className="panel compact-panel dashboard-rates">
                <div className="panel-title">
                  <h2>Taux de change</h2>
                  <Link
                    className="text-link"
                    to="/convertisseur"
                    aria-label="Ouvrir le convertisseur"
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
              <h2>Dépenses par catégorie</h2>
            </div>
            <Donut items={scope} categories={data.categories} />
          </section>
        )}
        {shown('summary') && (
          <section className="panel month-summary dashboard-summary">
            <div className="panel-title">
              <h2>
                <Landmark size={20} /> Résumé financier mensuel
              </h2>
              <Link className="text-link" to="/rapports">
                Ouvrir les rapports <ArrowRight size={16} />
              </Link>
            </div>
            <dl>
              <div>
                <dt>Revenus</dt>
                <dd>{format(month.income)}</dd>
              </div>
              <div>
                <dt>Dépenses</dt>
                <dd>{format(month.expense)}</dd>
              </div>
              <div>
                <dt>Économies</dt>
                <dd>{format(month.balance)}</dd>
              </div>
              <div>
                <dt>Transactions</dt>
                <dd>{month.count}</dd>
              </div>
            </dl>
          </section>
        )}
      </div>
      {guide && <Guide onClose={() => setGuide(false)} />}
      {editingOpening && <OpeningBalanceDialog onClose={() => setEditingOpening(false)} />}
    </div>
  )
}
