import { categoryName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { number } from '../../utils/amounts.js'
import { spendingGroups } from '../../utils/calculations.js'
import { ChartEmpty } from './ChartEmpty.jsx'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import { useFinance } from '../../hooks/useFinance.js'

export function Donut({ items, categories }) {
  const { data, format } = useFinance()
  const animate = !useReducedMotion()
  if (data.settings.hideAmounts) return <ChartEmpty text={translate('Montants masqués')} />
  const groups = spendingGroups(items, categories).map((group) => ({
    ...group,
    name: categoryName(group),
  }))
  const total = groups.reduce((sum, c) => sum + c.value, 0)
  if (!groups.length) return <ChartEmpty />
  return (
    <>
      <div
        className="donut"
        role="img"
        aria-label={translate('Répartition des dépenses par catégorie')}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              isAnimationActive={animate}
              animationDuration={430}
              data={groups}
              dataKey="value"
              nameKey="name"
              innerRadius="73%"
              outerRadius="94%"
              paddingAngle={3}
              stroke="none"
              cornerRadius={4}
            >
              {groups.map((c) => (
                <Cell key={c.id} fill={c.color} />
              ))}
            </Pie>
            <Tooltip
              itemStyle={{ color: 'var(--text)' }}
              formatter={(v) => format(v)}
              contentStyle={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                color: 'var(--text)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-total">
          <span>{translate('Total des dépenses')}</span>
          <strong>{format(total)}</strong>
        </div>
      </div>
      <div className="chart-legend">
        {groups.map((c) => (
          <div key={c.id}>
            <span>
              <i style={{ background: c.color }} />
              {c.name}
            </span>
            <strong>{number((c.value / total) * 100, 1)} %</strong>
          </div>
        ))}
      </div>
    </>
  )
}
