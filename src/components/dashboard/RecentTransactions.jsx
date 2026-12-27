import { categoryName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { Fragment, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useFinance } from '../../hooks/useFinance.js'
import { operations, partyName } from '../../data/merchants.js'
import { dateLabel } from '../../utils/dates.js'
import { TransactionDetails } from '../transactions/TransactionDetails.jsx'
import { TransactionIdentity } from '../transactions/TransactionIdentity.jsx'

export function RecentTransactions({ items }) {
  const { data, format } = useFinance()
  const [selected, setSelected] = useState(null)
  return (
    <div className="recent-list">
      {items.map((t, i) => {
        const category = data.categories.find((c) => c.id === t.category)
        const Direction = t.type === 'income' ? ArrowDownLeft : ArrowUpRight
        return (
          <Fragment key={t.id}>
            {items[i - 1]?.date !== t.date && (
              <h3 className="recent-day">
                {dateLabel(t.date, { day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
            )}
            <button className="recent-row recent-action" onClick={() => setSelected(t.id)}>
              <span className="inline">
                <TransactionIdentity transaction={t} category={category} />
                <span>
                  <strong>{t.title}</strong>
                  <small>
                    {[
                      partyName(t) || categoryName(category),
                      translate(operations[t.operation]?.label),
                      t.time,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </span>
              </span>
              <strong className={t.type}>
                <Direction size={14} aria-hidden="true" />
                {t.type === 'income' ? '+' : '−'}
                {format(t.mad)}
              </strong>
            </button>
          </Fragment>
        )
      })}
      {selected && <TransactionDetails id={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
