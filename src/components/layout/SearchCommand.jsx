import { useId, useState } from 'react'
import { ArrowLeftRight, ArrowRight, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '../common/Modal.jsx'
import { transactionMatches } from '../../data/merchants.js'
import { navigation } from './navigation.js'

const normalize = (value) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('fr-MA').trim()

export function SearchCommand({ transactions, cards, onClose }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const listId = useId()
  const term = normalize(query)
  const pages = navigation.filter((item) =>
    normalize(item.label + ' ' + item.keywords).includes(term),
  )
  const recent = term
    ? [...transactions]
        .filter((item) =>
          transactionMatches(
            item,
            term,
            cards.find((card) => card.id === item.cardId),
          ),
        )
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5)
    : []
  const options = [
    ...pages.map((item) => ({ ...item, id: item.path, group: 'Pages' })),
    ...recent.map((item) => ({
      id: item.id,
      label: item.title,
      path: '/transactions?detail=' + encodeURIComponent(item.id),
      icon: ArrowLeftRight,
      group: 'Transactions',
    })),
  ]
  const selected = options[Math.min(active, Math.max(0, options.length - 1))]

  function open(path) {
    onClose()
    navigate(path)
  }
  function move(event, delta) {
    event.preventDefault()
    if (!options.length) return
    const index = (Math.min(active, options.length - 1) + options.length + delta) % options.length
    setActive(index)
    document.getElementById(listId + '-' + index)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <Modal className="command-dialog" title="Rechercher dans Paynovix" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          open(selected?.path || '/transactions?q=' + encodeURIComponent(query.trim()))
        }}
      >
        <div className="command-input">
          <Search size={20} aria-hidden="true" />
          <input
            autoFocus
            value={query}
            role="combobox"
            autoComplete="off"
            aria-label="Rechercher des pages ou des transactions"
            placeholder="Une page ou une transaction…"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={selected ? listId + '-' + options.indexOf(selected) : undefined}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') move(event, 1)
              if (event.key === 'ArrowUp') move(event, -1)
            }}
          />
        </div>
        <ul
          className="command-results"
          id={listId}
          role="listbox"
          aria-label="Résultats de recherche"
        >
          {options.map(({ id, label, path, group, icon: Icon }, index) => (
            <li
              key={id}
              id={listId + '-' + index}
              role="option"
              aria-selected={selected?.id === id}
              onMouseMove={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => open(path)}
            >
              <span className="command-icon">
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="command-name">{label}</span>
              <small>{group}</small>
              <ArrowRight size={15} aria-hidden="true" />
            </li>
          ))}
        </ul>
        {!options.length && (
          <p className="command-empty" role="status">
            Aucune page ni transaction correspondante.
          </p>
        )}
        <div className="command-footer">
          <small>↑ ↓ pour parcourir · Entrée pour ouvrir</small>
          {term && (
            <button
              type="button"
              className="text-link"
              onClick={() => open('/transactions?q=' + encodeURIComponent(query.trim()))}
            >
              Rechercher dans les transactions <ArrowRight size={14} />
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}
