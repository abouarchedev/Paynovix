import { TransactionTable } from '../components/transactions/TransactionTable.jsx'
import { accountName } from '../i18n/categoryName.js'
import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, Search, Download, Plus, ChevronRight, Upload } from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { exportCsv } from '../utils/export.js'
import { filtered } from '../utils/calculations.js'

import { Confirm } from '../components/common/Modal.jsx'
import { Empty } from '../components/common/Empty.jsx'

import { CsvImportDialog } from '../components/transactions/CsvImportDialog.jsx'
import { TransactionDetails } from '../components/transactions/TransactionDetails.jsx'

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
        title={translate('Transactions')}
        text={translate('Retrouvez et gérez vos revenus et vos dépenses.')}
        actions={
          <>
            <button className="button secondary" onClick={() => setImporting(true)}>
              <Upload size={17} /> {translate('Importer un CSV')}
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
              {selectedRows.length
                ? translate('Exporter la sélection')
                : translate('Exporter le CSV')}
            </button>
            <button className="button primary" onClick={add}>
              <Plus size={18} /> {translate('Ajouter une transaction')}
            </button>
          </>
        }
      />
      <section
        className="panel table-panel transaction-panel"
        aria-label={translate('Historique des transactions')}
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
              aria-label={translate('Rechercher')}
              value={query}
              onChange={(e) => changeParam('q', e.target.value)}
              placeholder={translate('Rechercher…')}
            />
          </label>
          <select
            aria-label={translate('Filtrer par compte')}
            value={accountId}
            onChange={(event) => changeParam('compte', event.target.value)}
          >
            <option value="">{translate('Tous les comptes')}</option>
            {data.accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {accountName(account)}
              </option>
            ))}
          </select>
          {data.cards.length > 0 && (
            <select
              aria-label={translate('Filtrer par carte')}
              value={cardId}
              onChange={(e) => changeParam('carte', e.target.value)}
            >
              <option value="">{translate('Toutes les cartes')}</option>
              {data.cards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                  {card.archived ? translate(' (archivée)') : ''}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label={translate('Trier les transactions')}
            value={order}
            onChange={(e) => {
              setOrder(e.target.value)
              setPage(1)
            }}
          >
            <option value="date-desc">{translate('Les plus récentes')}</option>
            <option value="date-asc">{translate('Les plus anciennes')}</option>
            <option value="amount-desc">{translate('Montant décroissant')}</option>
            <option value="amount-asc">{translate('Montant croissant')}</option>
          </select>
        </TransactionFilters>
        {rows.length ? (
          <div className="table-responsive">
            <TransactionTable
              allChecked={allChecked}
              checkRows={checkRows}
              rows={rows}
              data={data}
              checked={checked}
              setSelected={setSelected}
              format={format}
              setTransaction={setTransaction}
              setDeleting={setDeleting}
            />
          </div>
        ) : (
          <Empty
            title={translate('Aucune transaction trouvée')}
            text={translate('Ajustez vos filtres ou ajoutez un mouvement.')}
            action={
              <button className="button primary" onClick={add}>
                <Plus size={17} /> {translate('Ajouter une transaction')}
              </button>
            }
          />
        )}
        {matches.length > 0 && (
          <div className="pagination-line">
            <span>
              {translate('{start}–{end} sur {count}', {
                start: (shown - 1) * 10 + 1,
                end: Math.min(shown * 10, matches.length),
                count: matches.length,
              })}
            </span>
            <nav className="inline" aria-label={translate('Pagination des transactions')}>
              <button
                className="icon-button"
                aria-label={translate('Page précédente')}
                disabled={shown <= 1}
                onClick={() => setPage(shown - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                {translate('Page')} {shown} {translate('sur')} {max}
              </span>
              <button
                className="icon-button"
                aria-label={translate('Page suivante')}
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
          title={translate('Supprimer la transaction ?')}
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
