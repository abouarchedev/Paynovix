import { SlidersHorizontal } from 'lucide-react'
import { Period } from '../common/Period.jsx'

export function TransactionFilters({ filters, onChange, categories, children }) {
  return (
    <div className="filter-row" role="group" aria-label="Filtres des transactions">
      <span className="filter-marker" aria-hidden="true">
        <SlidersHorizontal size={17} strokeWidth={1.75} /> Filtres
      </span>
      {children}
      <select
        aria-label="Type de transaction"
        value={filters.type || ''}
        onChange={(e) => onChange({ ...filters, type: e.target.value, category: '' })}
      >
        <option value="">Tous les types</option>
        <option value="income">Revenus</option>
        <option value="expense">Dépenses</option>
      </select>
      <select
        aria-label="Catégorie"
        value={filters.category || ''}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
      >
        <option value="">Toutes les catégories</option>
        {categories
          .filter((c) => !filters.type || filters.type === c.type)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
      </select>
      <Period value={filters} onChange={onChange} />
    </div>
  )
}
