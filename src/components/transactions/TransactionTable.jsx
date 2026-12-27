import { categoryName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { ArrowDownUp, Pencil, Trash2 } from 'lucide-react'
import { dateLabel } from '../../utils/dates.js'
import { money, scale } from '../../utils/amounts.js'
import { typeLabel } from '../../data/catalogs.js'
import { TransactionIdentity } from './TransactionIdentity.jsx'
import { operations, partyName } from '../../data/merchants.js'

export function TransactionTable({
  allChecked,
  checkRows,
  rows,
  data,
  checked,
  setSelected,
  format,
  setTransaction,
  setDeleting,
}) {
  return (
    <table className="finance-table" role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader" className="transaction-check">
            <input
              type="checkbox"
              aria-label={translate('Sélectionner la page')}
              checked={allChecked}
              onChange={() => checkRows(rows.map((t) => t.id))}
            />
          </th>
          <th scope="col" role="columnheader">
            {translate('Intitulé')}
          </th>
          <th scope="col" role="columnheader">
            {translate('Catégorie')}
          </th>
          <th scope="col" role="columnheader">
            {translate('Date')}
          </th>
          <th scope="col" role="columnheader">
            {translate('Paiement')}
          </th>
          <th scope="col" role="columnheader">
            <span className="inline">
              {translate('Montant')} <ArrowDownUp size={13} />
            </span>
          </th>
          <th scope="col" role="columnheader">
            {translate('Type')}
          </th>
          <th scope="col" role="columnheader">
            {translate('Actions')}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((t) => {
          const category = data.categories.find((c) => c.id === t.category)
          return (
            <tr key={t.id} role="row">
              <td role="cell" className="transaction-check">
                <input
                  type="checkbox"
                  aria-label={translate('Sélectionner ') + t.title}
                  checked={checked.includes(t.id)}
                  onChange={() => checkRows([t.id])}
                />
              </td>
              <td role="cell" className="transaction-name">
                <span className="inline">
                  <TransactionIdentity transaction={t} category={category} />
                  <span>
                    <button
                      type="button"
                      className="transaction-link"
                      onClick={() => setSelected(t.id)}
                    >
                      {t.title}
                    </button>
                    <small>
                      {[partyName(t) || t.description, translate(operations[t.operation]?.label)]
                        .filter(Boolean)
                        .join(' · ')}
                    </small>
                  </span>
                </span>
              </td>
              <td role="cell" className="transaction-category">
                {categoryName(category)}
              </td>
              <td role="cell" className="transaction-date">
                {dateLabel(t.date)}
                {t.time && <small>{t.time}</small>}
              </td>
              <td role="cell" className="transaction-payment">
                {translate(t.payment)}
              </td>
              <td role="cell" className="transaction-amount">
                <strong className={t.type}>
                  {t.type === 'income' ? '+' : '−'}
                  {format(t.mad)}
                </strong>
                {!data.settings.hideAmounts && t.currency !== 'MAD' && (
                  <small>{money(t.amount / scale(t.currency), t.currency)}</small>
                )}
              </td>
              <td role="cell" className="transaction-type">
                <span className={'tag ' + t.type}>{translate(typeLabel(t.type))}</span>
              </td>
              <td role="cell" className="transaction-actions">
                <div className="inline">
                  <button
                    className="icon-button"
                    aria-label={translate('Modifier ') + t.title}
                    onClick={() => setTransaction(t)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label={translate('Supprimer ') + t.title}
                    onClick={() => setDeleting(t)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
