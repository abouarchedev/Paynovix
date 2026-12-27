import { TransactionAdvancedFields } from './TransactionAdvancedFields.jsx'
import { accountName, categoryName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { useId, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useFinance } from '../../hooks/useFinance.js'
import { useExchangeRates } from '../../hooks/useExchangeRates.js'
import { day } from '../../utils/dates.js'
import { addMerchant, operations } from '../../data/merchants.js'
import { payments } from '../../data/catalogs.js'
import { rateBetween } from '../../services/currencyService.js'
import { minor, scale, number } from '../../utils/amounts.js'
import { prepareTransaction } from '../../utils/transactionDraft.js'
import { Field } from '../common/Field.jsx'
import { Modal } from '../common/Modal.jsx'
import { CurrencyOptions } from '../common/CurrencyOptions.jsx'

export function TransactionEditor({ item, onClose }) {
  const { user } = useAuth()
  const { data, save } = useFinance()
  const { rates, snapshot, stale } = useExchangeRates()
  const [draft, setDraft] = useState(() =>
    item
      ? { ...item, amount: String(item.amount / scale(item.currency)), manual: '' }
      : {
          title: '',
          type: 'expense',
          amount: '',
          currency: 'MAD',
          date: day(),
          category: '',
          payment: payments[1],
          description: '',
          manual: '',
        },
  )
  const [error, setError] = useState('')
  const [remember, setRemember] = useState(false)
  const merchantList = useId()
  const operation = Object.hasOwn(operations, draft.operation) ? operations[draft.operation] : null
  const party = draft.operation === 'gift' && draft.type === 'income' ? 'sender' : operation?.party
  const categories = data.categories.filter((c) => c.type === draft.type)
  const set = (part) => {
    setDraft({ ...draft, ...part })
    if (error) setError('')
  }
  const historical = Boolean(snapshot && draft.date < day(new Date(snapshot.updated)))
  const preserved = item && draft.currency === item.currency && draft.date === item.date
  const liveRate = rateBetween(rates, draft.currency, 'MAD')
  const requireManual = draft.currency !== 'MAD' && !preserved && (!liveRate || historical)
  function submit(e) {
    e.preventDefault()
    let transaction
    try {
      transaction = prepareTransaction({
        draft,
        item,
        snapshot,
        preserved,
        liveRate,
        requireManual,
        categories,
        allCategories: data.categories,
        transactions: data.transactions,
        party,
        userId: user.id,
      })
    } catch (error) {
      setError(translate(error.message))
      return
    }
    const saved = save(
      (d) => {
        if (
          transaction.cardId &&
          !d.cards.some(
            (card) =>
              card.id === transaction.cardId && (!card.archived || item?.cardId === card.id),
          )
        )
          throw new Error(translate('La carte associée n’est plus disponible.'))
        return {
          ...d,
          merchants:
            remember && transaction.merchant
              ? addMerchant(d.merchants, transaction.merchant)
              : d.merchants,
          transactions: item
            ? d.transactions.map((x) => (x.id === item.id ? transaction : x))
            : [transaction, ...d.transactions],
        }
      },
      item ? 'Transaction modifiée.' : 'Transaction ajoutée.',
    )
    if (saved) onClose()
    else
      setError(
        translate(
          'La transaction n’a pas pu être enregistrée. Vérifiez les informations ou le message de sauvegarde.',
        ),
      )
  }
  return (
    <Modal
      title={item ? translate('Modifier la transaction') : translate('Ajouter une transaction')}
      onClose={onClose}
    >
      <form className="form-grid" onSubmit={submit}>
        {error && (
          <p id="transaction-error" role="alert" className="wide form-error">
            {translate(error)}
          </p>
        )}
        <Field label={translate('Intitulé')} wide>
          <input
            value={draft.title}
            onChange={(e) => set({ title: e.target.value })}
            maxLength={100}
            placeholder={translate('Ex. Courses alimentaires')}
            required
            autoFocus
          />
        </Field>
        <Field label={translate('Nature de l’opération')}>
          <select
            value={draft.operation || ''}
            onChange={(e) => {
              const value = e.target.value
              const next = Object.hasOwn(operations, value) ? operations[value] : null
              const type = next?.type || draft.type
              set({
                operation: value,
                type,
                category: type === draft.type ? draft.category : '',
                payment: ['sent', 'received'].includes(value) ? payments[2] : draft.payment,
                cardId: ['sent', 'received'].includes(value) ? '' : draft.cardId,
              })
            }}
          >
            <option value="">{translate('Non précisée')}</option>
            {Object.entries(operations).map(([key, value]) => (
              <option key={key} value={key}>
                {translate(value.label)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={translate('Type')}>
          <select
            disabled={Boolean(operation?.type)}
            value={draft.type}
            onChange={(e) => set({ type: e.target.value, category: '' })}
          >
            <option value="expense">{translate('Dépense')}</option>
            <option value="income">{translate('Revenu')}</option>
          </select>
        </Field>
        <Field label={translate('Catégorie')}>
          <select
            required
            value={draft.category || categories[0]?.id || ''}
            onChange={(e) => set({ category: e.target.value })}
          >
            {!categories.length && <option value="">{translate('Créez une catégorie')}</option>}
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryName(c)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={translate('Montant')}>
          <input
            aria-invalid={Boolean(error && !Number.isFinite(minor(draft.amount, draft.currency)))}
            aria-describedby={error ? 'transaction-error' : undefined}
            required
            inputMode={draft.currency === 'JPY' ? 'numeric' : 'decimal'}
            placeholder="0,00"
            value={draft.amount}
            onChange={(e) => set({ amount: e.target.value })}
          />
        </Field>
        <Field label={translate('Devise')}>
          <select
            value={draft.currency}
            onChange={(e) => set({ currency: e.target.value, manual: '' })}
          >
            <CurrencyOptions />
          </select>
        </Field>
        {draft.currency !== 'MAD' && (
          <div className="wide fx-field">
            <Field
              label={
                requireManual
                  ? translate('Taux manuel requis · MAD pour 1 {currency}', {
                      currency: draft.currency,
                    })
                  : translate('Taux manuel facultatif · MAD pour 1 {currency}', {
                      currency: draft.currency,
                    })
              }
              wide
            >
              <input
                inputMode="decimal"
                required={requireManual}
                value={draft.manual}
                onChange={(e) => set({ manual: e.target.value })}
                placeholder={
                  preserved
                    ? String(item.rate)
                    : liveRate
                      ? number(liveRate, 6)
                      : translate('Saisir le taux')
                }
              />
            </Field>
            <small>
              {requireManual
                ? historical
                  ? translate('Un taux historique doit être saisi manuellement.')
                  : translate('Aucun taux disponible pour cette devise.')
                : preserved
                  ? translate('Le taux d’origine sera conservé si ce champ reste vide.')
                  : stale
                    ? translate('Le dernier taux connu peut être obsolète.')
                    : translate('Le taux indicatif affiché sera enregistré avec la transaction.')}
            </small>
          </div>
        )}
        <Field label={translate('Date')}>
          <input
            required
            type="date"
            value={draft.date}
            onChange={(e) => set({ date: e.target.value })}
          />
        </Field>
        <Field label={translate('Compte financier')}>
          <select
            value={draft.accountId || 'principal'}
            onChange={(e) => set({ accountId: e.target.value })}
          >
            {data.accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {accountName(account)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={translate('Mode de paiement')}>
          <select
            value={draft.payment}
            onChange={(e) => set({ payment: e.target.value, cardId: '' })}
          >
            {payments.map((p) => (
              <option key={p} value={p}>
                {translate(p)}
              </option>
            ))}
          </select>
        </Field>
        <TransactionAdvancedFields
          item={item}
          draft={draft}
          set={set}
          data={data}
          party={party}
          merchantList={merchantList}
          remember={remember}
          setRemember={setRemember}
        />
        <div className="wide modal-actions">
          <button className="button secondary" type="button" onClick={onClose}>
            {translate('Annuler')}
          </button>
          <button className="button primary">{translate('Enregistrer')}</button>
        </div>
      </form>
    </Modal>
  )
}
