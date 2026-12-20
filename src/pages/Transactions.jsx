import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ChevronLeft,
  Search,
  ArrowDownUp,
  Download,
  Pencil,
  Plus,
  Trash2,
  ChevronRight,
  Upload,
} from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { exportCsv } from '../utils/export.js'
import { filtered } from '../utils/calculations.js'
import { dateLabel } from '../utils/dates.js'
import { money, scale } from '../utils/amounts.js'
import { typeLabel } from '../data/catalogs.js'
import { Confirm } from '../components/common/Modal.jsx'
import { Empty } from '../components/common/Empty.jsx'
import { TransactionIdentity } from '../components/transactions/TransactionIdentity.jsx'
import { CsvImportDialog } from '../components/transactions/CsvImportDialog.jsx'
import { TransactionDetails } from '../components/transactions/TransactionDetails.jsx'
import { operations, partyName } from '../data/merchants.js'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { TransactionFilters } from '../components/transactions/TransactionFilters.jsx'

export default function Transactions() {
  const { data, format, removeWithUndo, setTransaction } = useFinance()
  const [params, setParams] = useSearchParams()
  const [filters, setFilters] = useState({ period: 'all' })
  const [order, setOrder] = useState('date-desc')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState(null)
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState([])
  const [importing, setImporting] = useState(false)
  const detailId = params.get('detail') || ''
  const cardId = params.get('carte') || ''
  const accountId = params.get('compte') || ''
  function changeParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setPage(1)
  }
  const query = params.get('q') || ''
  const selectedCategory = params.get('categorie') || filters.category || ''
  const matches = filtered(
    data.transactions,
    { ...filters, category: selectedCategory, query, cardId, accountId },
    data.categories,
    data.cards,
  ).sort((a, b) => {
    const dir = order.endsWith('desc') ? -1 : 1
    return (
      dir *
      (order.startsWith('date')
        ? a.date.localeCompare(b.date) ||
          (a.time || '').localeCompare(b.time || '') ||
          a.created.localeCompare(b.created)
        : a.mad - b.mad)
    )
  })
  const max = Math.max(1, Math.ceil(matches.length / 10))
  const shown = Math.min(page, max)
  const rows = matches.slice((shown - 1) * 10, shown * 10)
  const selectedRows = matches.filter((t) => checked.includes(t.id))
  const allChecked = rows.length > 0 && rows.every((t) => checked.includes(t.id))
  const checkRows = (ids) =>
    setChecked((current) =>
      ids.every((id) => current.includes(id))
        ? current.filter((id) => !ids.includes(id))
        : [...new Set([...current, ...ids])],
    )
  const add = () => setTransaction({})
  return (
    <>
      <PageTitle
        title="Transactions"
        text="Retrouvez et gérez vos revenus et vos dépenses."
        actions={
          <>
            <button className="button secondary" onClick={() => setImporting(true)}>
              <Upload size={17} /> Importer un CSV
            </button>
            <button
              className="button secondary"
              disabled={!matches.length}
              onClick={() =>
                exportCsv(
                  selectedRows.length ? selectedRows : matches,
                  data.categories,
                  data.cards,
                  data.accounts,
                )
              }
            >
              <Download size={17} />{' '}
              {selectedRows.length ? 'Exporter la sélection' : 'Exporter le CSV'}
            </button>
            <button className="button primary" onClick={add}>
              <Plus size={18} /> Ajouter une transaction
            </button>
          </>
        }
      />
      <section
        className="panel table-panel transaction-panel"
        aria-label="Historique des transactions"
      >
        <TransactionFilters
          categories={data.categories}
          filters={{ ...filters, category: selectedCategory }}
          onChange={(v) => {
            setFilters(v)
            setPage(1)
            if (params.has('categorie')) {
              const next = new URLSearchParams(params)
              next.delete('categorie')
              setParams(next, { replace: true })
            }
          }}
        >
          <label className="filter-search">
            <Search size={17} />
            <input
              aria-label="Rechercher"
              value={query}
              onChange={(e) => changeParam('q', e.target.value)}
              placeholder="Rechercher…"
            />
          </label>
          <select
            aria-label="Filtrer par compte"
            value={accountId}
            onChange={(event) => changeParam('compte', event.target.value)}
          >
            <option value="">Tous les comptes</option>
            {data.accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
          {data.cards.length > 0 && (
            <select
              aria-label="Filtrer par carte"
              value={cardId}
              onChange={(e) => changeParam('carte', e.target.value)}
            >
              <option value="">Toutes les cartes</option>
              {data.cards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                  {card.archived ? ' (archivée)' : ''}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Trier les transactions"
            value={order}
            onChange={(e) => {
              setOrder(e.target.value)
              setPage(1)
            }}
          >
            <option value="date-desc">Les plus récentes</option>
            <option value="date-asc">Les plus anciennes</option>
            <option value="amount-desc">Montant décroissant</option>
            <option value="amount-asc">Montant croissant</option>
          </select>
        </TransactionFilters>
        {rows.length ? (
          <div className="table-responsive">
            <table className="finance-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader" className="transaction-check">
                    <input
                      type="checkbox"
                      aria-label="Sélectionner la page"
                      checked={allChecked}
                      onChange={() => checkRows(rows.map((t) => t.id))}
                    />
                  </th>
                  <th scope="col" role="columnheader">
                    Intitulé
                  </th>
                  <th scope="col" role="columnheader">
                    Catégorie
                  </th>
                  <th scope="col" role="columnheader">
                    Date
                  </th>
                  <th scope="col" role="columnheader">
                    Paiement
                  </th>
                  <th scope="col" role="columnheader">
                    <span className="inline">
                      Montant <ArrowDownUp size={13} />
                    </span>
                  </th>
                  <th scope="col" role="columnheader">
                    Type
                  </th>
                  <th scope="col" role="columnheader">
                    Actions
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
                          aria-label={'Sélectionner ' + t.title}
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
                              {[partyName(t) || t.description, operations[t.operation]?.label]
                                .filter(Boolean)
                                .join(' · ')}
                            </small>
                          </span>
                        </span>
                      </td>
                      <td role="cell" className="transaction-category">
                        {category?.name}
                      </td>
                      <td role="cell" className="transaction-date">
                        {dateLabel(t.date)}
                        {t.time && <small>{t.time}</small>}
                      </td>
                      <td role="cell" className="transaction-payment">
                        {t.payment}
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
                        <span className={'tag ' + t.type}>{typeLabel(t.type)}</span>
                      </td>
                      <td role="cell" className="transaction-actions">
                        <div className="inline">
                          <button
                            className="icon-button"
                            aria-label={'Modifier ' + t.title}
                            onClick={() => setTransaction(t)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="icon-button"
                            aria-label={'Supprimer ' + t.title}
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
          </div>
        ) : (
          <Empty
            title="Aucune transaction trouvée"
            text="Ajustez vos filtres ou ajoutez un mouvement."
            action={
              <button className="button primary" onClick={add}>
                <Plus size={17} /> Ajouter une transaction
              </button>
            }
          />
        )}
        {matches.length > 0 && (
          <div className="pagination-line">
            <span>
              {(shown - 1) * 10 + 1}–{Math.min(shown * 10, matches.length)} sur {matches.length}{' '}
              transaction{matches.length > 1 ? 's' : ''}
            </span>
            <nav className="inline" aria-label="Pagination des transactions">
              <button
                className="icon-button"
                aria-label="Page précédente"
                disabled={shown <= 1}
                onClick={() => setPage(shown - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                Page {shown} sur {max}
              </span>
              <button
                className="icon-button"
                aria-label="Page suivante"
                disabled={shown >= max}
                onClick={() => setPage(shown + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </nav>
          </div>
        )}
      </section>
      {importing && <CsvImportDialog onClose={() => setImporting(false)} />}
      {(selected || detailId) && (
        <TransactionDetails
          id={selected || detailId}
          onClose={() => {
            setSelected(null)
            if (detailId) changeParam('detail', '')
          }}
        />
      )}
      {deleting && (
        <Confirm
          title="Supprimer la transaction ?"
          text={'Cette action supprimera « ' + deleting.title + ' ».'}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            if (removeWithUndo('transactions', deleting.id, 'Transaction supprimée.'))
              setDeleting(null)
          }}
        />
      )}
    </>
  )
}
