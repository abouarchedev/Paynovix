import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { useFinance } from '../../hooks/useFinance.js'
import { operations, partyLabels, partyName } from '../../data/merchants.js'
import { typeLabel } from '../../data/catalogs.js'
import { money, number, scale } from '../../utils/amounts.js'
import { dateLabel } from '../../utils/dates.js'
import { TransactionIdentity } from './TransactionIdentity.jsx'
import { Confirm, Modal } from '../common/Modal.jsx'

export function TransactionDetails({ id, onClose }) {
  const { data, format, removeWithUndo, setTransaction } = useFinance()
  const [deleting, setDeleting] = useState(false)
  const t = data.transactions.find((item) => item.id === id)
  if (!t)
    return (
      <Modal title="Transaction indisponible" onClose={onClose}>
        <p>Cette transaction n’est plus disponible.</p>
      </Modal>
    )
  const operation = operations[t.operation]
  const card = data.cards.find((item) => item.id === t.cardId)
  const details = [
    ['Nature', operation?.label],
    ['Type', typeLabel(t.type)],
    ['Catégorie', data.categories.find((c) => c.id === t.category)?.name],
    [
      partyLabels[
        t.sender
          ? 'sender'
          : t.beneficiary
            ? 'beneficiary'
            : t.merchant
              ? 'merchant'
              : operation?.party
      ] || 'Contrepartie',
      partyName(t),
    ],
    ['Date', dateLabel(t.date)],
    ['Heure', t.time],
    ['Paiement', t.payment],
    ['Compte', data.accounts.find((a) => a.id === (t.accountId || 'principal'))?.name],
    ['Carte', card && card.name + ' · ' + card.digits + (card.archived ? ' (archivée)' : '')],
    ['Référence', t.reference],
    [
      'Montant d’origine',
      data.settings.hideAmounts ? '••••••' : money(t.amount / scale(t.currency), t.currency),
    ],
    ['Montant de référence', data.settings.hideAmounts ? '••••••' : money(t.mad / 100)],
    [
      'Taux historique',
      t.currency !== 'MAD'
        ? '1 ' +
          t.currency +
          ' = ' +
          number(t.rate, 6) +
          ' MAD · ' +
          dateLabel(t.rateDate) +
          ' · ' +
          (t.rateSource === 'api' ? 'API' : 'Manuel')
        : null,
    ],
    ['Description', t.description],
  ]
  if (deleting)
    return (
      <Confirm
        title="Supprimer la transaction ?"
        text={'Cette action supprimera « ' + t.title + ' ».'}
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          if (removeWithUndo('transactions', id, 'Transaction supprimée.')) onClose()
        }}
      />
    )
  return (
    <Modal title={t.title} onClose={onClose}>
      <p className={'inline detail-amount ' + t.type}>
        <TransactionIdentity
          transaction={t}
          category={data.categories.find((c) => c.id === t.category)}
        />
        {t.type === 'income' ? '+' : '−'}
        {format(t.mad)}
      </p>
      <dl className="transaction-details">
        {details
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <div className="modal-actions">
        <button
          className="button secondary"
          onClick={() => {
            onClose()
            setTransaction(t)
          }}
        >
          <Pencil size={16} /> Modifier
        </button>
        <button className="button danger" onClick={() => setDeleting(true)}>
          <Trash2 size={16} /> Supprimer
        </button>
      </div>
    </Modal>
  )
}
