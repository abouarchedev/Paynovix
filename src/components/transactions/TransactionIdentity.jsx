import { CategoryIcon } from '../common/CategoryIcon.jsx'
import { partyName } from '../../data/merchants.js'

export function TransactionIdentity({ transaction, category }) {
  const party = partyName(transaction)
  if (!party) return <CategoryIcon category={category} type={transaction.type} />
  const monogram = party
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toLocaleUpperCase('fr-MA')
  return (
    <span className="merchant-mark" aria-hidden="true">
      {monogram}
    </span>
  )
}
