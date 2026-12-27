import { translate } from '../../i18n/language.js'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import { FinanceTooltip } from './FinanceTooltip.jsx'
import { balanceActivity, timeSeries } from '../../utils/calculations.js'
import { ChartEmpty } from './ChartEmpty.jsx'
import { useFinance } from '../../hooks/useFinance.js'

const tick = { fill: 'var(--muted)', fontSize: 11 }
export function FlowChart({
  items,
  bucket = 'month',
  fill = false,
  kind = 'bars',
  balanceRange = ['', ''],
}) {
  const { data, format, currency } = useFinance()
  const animate = !useReducedMotion()
  if (data.settings.hideAmounts) return <ChartEmpty text={translate('Montants masqués')} />
  const activity =
    kind === 'balance' ? balanceActivity(data, balanceRange) : { items, startingBalance: 0 }
  if (!activity.items.length && kind !== 'balance') return <ChartEmpty />
  if (!activity.items.length && kind === 'balance')
    return (
      <ChartEmpty
        text={translate('Solde sur cette période : ') + format(activity.startingBalance)}
      />
    )
  const rows = timeSeries(activity.items, bucket, fill, activity.startingBalance)
  const axis = (value) => {
    const rendered = format(value)
    return rendered
      .replace(currency, '')
      .replace(/([,.]00)\s*$/, '')
      .trim()
  }
  const common = (
    <>
      <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="2 4" />
      <XAxis
        dataKey="label"
        tick={tick}
        tickLine={false}
        axisLine={false}
        tickMargin={10}
        minTickGap={13}
      />
      <YAxis
        width={59}
        tick={tick}
        tickLine={false}
        axisLine={false}
        tickFormatter={axis}
        tickCount={5}
      />
      <Tooltip
        wrapperStyle={{ zIndex: 2 }}
        cursor={{ fill: 'var(--soft)' }}
        content={<FinanceTooltip format={format} bucket={bucket} />}
      />
    </>
  )
  return (
    <div
      className="chart-size"
      role="group"
      aria-label={
        kind === 'bars'
          ? translate('Comparatif des revenus et des dépenses')
          : kind === 'saving'
            ? translate('Évolution de l’épargne')
            : translate('Évolution du solde')
      }
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {kind === 'bars' ? (
          <BarChart
            data={rows}
            barGap={4}
            maxBarSize={24}
            margin={{ top: 6, right: 8, bottom: 4, left: -8 }}
          >
            {common}
            <Bar
              isAnimationActive={animate}
              animationDuration={430}
              name="Revenus"
              dataKey="income"
              fill="var(--chart-primary)"
              radius={[5, 5, 1, 1]}
            />
            <Bar
              isAnimationActive={animate}
              animationDuration={430}
              name="Dépenses"
              dataKey="expense"
              fill="var(--chart-secondary)"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        ) : (
          <AreaChart data={rows} margin={{ top: 6, right: 10, bottom: 4, left: -8 }}>
            {common}
            <Area
              isAnimationActive={animate}
              animationDuration={430}
              name={kind === 'saving' ? translate('Épargne') : translate('Solde cumulé')}
              dataKey={kind === 'saving' ? 'balance' : 'cumulative'}
              type="monotone"
              dot={rows.length === 1}
              stroke="var(--chart-primary)"
              strokeWidth={2.5}
              fill="var(--chart-primary)"
              fillOpacity={0.14}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
