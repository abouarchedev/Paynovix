import { categoryName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { SlidersHorizontal } from 'lucide-react'
import { Period } from '../common/Period.jsx'

export function TransactionFilters({ filters, onChange, categories, children }) {
  return (
    <div className="filter-row" role="group" aria-label={translate('Filtres des transactions')}>
      <span className="filter-marker" aria-hidden="true">
        <SlidersHorizontal size={17} strokeWidth={1.75} /> {translate('Filtres')}
      </span>
      {children}
      <select
        aria-label={translate('Type de transaction')}
        value={filters.type || ''}
        onChange={(e) => onChange({ ...filters, type: e.target.value, category: '' })}
      >
        <option value="">{translate('Tous les types')}</option>
        <option value="income">{translate('Revenus')}</option>
        <option value="expense">{translate('Dépenses')}</option>
      </select>
      <select
        aria-label={translate('Catégorie')}
        value={filters.category || ''}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
      >
        <option value="">{translate('Toutes les catégories')}</option>
        {categories
          .filter((c) => !filters.type || filters.type === c.type)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {categoryName(c)}
            </option>
          ))}
      </select>
      <Period value={filters} onChange={onChange} />
    </div>
  )
}
