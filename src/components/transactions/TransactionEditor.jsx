import { useId, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useFinance } from '../../hooks/useFinance.js'
import { useExchangeRates } from '../../hooks/useExchangeRates.js'
import { day } from '../../utils/dates.js'
import { addMerchant, merchants, operations, partyLabels } from '../../data/merchants.js'
import { payments } from '../../data/catalogs.js'
import { rateBetween } from '../../services/currencyService.js'
import { minor, toMad, scale, number } from '../../utils/amounts.js'
import { validTransaction } from '../../utils/validators.js'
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
    const { manual, ...fields } = draft
    const timestamp = new Date().toISOString()
    const amount = minor(draft.amount, draft.currency)
    if (!Number.isFinite(amount)) {
      setError('Montant : saisissez une valeur positive avec la précision de la devise choisie.')
      return
    }
    if (!draft.title.trim()) {
      setError('Intitulé : saisissez un nom pour cette transaction.')
      return
    }
    if (!fields.category && !categories.length) {
      setError('Catégorie : créez une catégorie adaptée avant d’enregistrer.')
      return
    }
    const custom = draft.currency !== 'MAD' && manual.trim() !== ''
    const rate =
      draft.currency === 'MAD'
        ? 1
        : custom
          ? Number(manual.replace(',', '.'))
          : preserved
            ? item.rate
            : requireManual
              ? null
              : liveRate
    const t = {
      ...fields,
      title: fields.title.trim(),
      category: fields.category || categories[0]?.id,
      id: item?.id || crypto.randomUUID(),
      userId: user.id,
      amount,
      rate,
      mad: toMad(amount, draft.currency, rate),
      rateDate:
        draft.currency === 'MAD' || custom
          ? draft.date
          : preserved
            ? item.rateDate
            : snapshot
              ? day(new Date(snapshot.updated))
              : '',
      rateSource:
        draft.currency === 'MAD' ? 'base' : custom ? 'manual' : preserved ? item.rateSource : 'api',
      created: item?.created || timestamp,
      updated: timestamp,
    }
    for (const key of Object.keys(partyLabels)) {
      if (key === party) t[key] = (fields[key] || '').trim()
      else delete t[key]
    }
    t.reference = (fields.reference || '').trim()
    if (!validTransaction(t, data.categories)) {
      setError(
        'Vérifiez le montant, la précision de la devise, la catégorie, la date et le taux de change.',
      )
      return
    }
    if (
      !Number.isSafeInteger(
        data.transactions.reduce((sum, x) => sum + (x.id === t.id ? 0 : x.mad), t.mad),
      )
    ) {
      setError('Le montant total des transactions dépasse la limite prise en charge.')
      return
    }
    const saved = save(
      (d) => {
        if (
          t.cardId &&
          !d.cards.some(
            (card) => card.id === t.cardId && (!card.archived || item?.cardId === card.id),
          )
        )
          throw new Error('La carte associée n’est plus disponible.')
        return {
          ...d,
          merchants: remember && t.merchant ? addMerchant(d.merchants, t.merchant) : d.merchants,
          transactions: item
            ? d.transactions.map((x) => (x.id === item.id ? t : x))
            : [t, ...d.transactions],
        }
      },
      item ? 'Transaction modifiée.' : 'Transaction ajoutée.',
    )
    if (saved) onClose()
    else
      setError(
        'La transaction n’a pas pu être enregistrée. Vérifiez les informations ou le message de sauvegarde.',
      )
  }
  return (
    <Modal title={item ? 'Modifier la transaction' : 'Ajouter une transaction'} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        {error && (
          <p id="transaction-error" role="alert" className="wide form-error">
            {error}
          </p>
        )}
        <Field label="Intitulé" wide>
          <input
            value={draft.title}
            onChange={(e) => set({ title: e.target.value })}
            maxLength={100}
            placeholder="Ex. Courses alimentaires"
            required
            autoFocus
          />
        </Field>
        <Field label="Nature de l’opération">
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
            <option value="">Non précisée</option>
            {Object.entries(operations).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Type">
          <select
            disabled={Boolean(operation?.type)}
            value={draft.type}
            onChange={(e) => set({ type: e.target.value, category: '' })}
          >
            <option value="expense">Dépense</option>
            <option value="income">Revenu</option>
          </select>
        </Field>
        <Field label="Catégorie">
          <select
            required
            value={draft.category || categories[0]?.id || ''}
            onChange={(e) => set({ category: e.target.value })}
          >
            {!categories.length && <option value="">Créez une catégorie</option>}
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Montant">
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
        <Field label="Devise">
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
                  ? 'Taux manuel requis · MAD pour 1 ' + draft.currency
                  : 'Taux manuel facultatif · MAD pour 1 ' + draft.currency
              }
              wide
            >
              <input
                inputMode="decimal"
                required={requireManual}
                value={draft.manual}
                onChange={(e) => set({ manual: e.target.value })}
                placeholder={
                  preserved ? String(item.rate) : liveRate ? number(liveRate, 6) : 'Saisir le taux'
                }
              />
            </Field>
            <small>
              {requireManual
                ? historical
                  ? 'Un taux historique doit être saisi manuellement.'
                  : 'Aucun taux disponible pour cette devise.'
                : preserved
                  ? 'Le taux d’origine sera conservé si ce champ reste vide.'
                  : stale
                    ? 'Le dernier taux connu peut être obsolète.'
                    : 'Le taux indicatif affiché sera enregistré avec la transaction.'}
            </small>
          </div>
        )}
        <Field label="Date">
          <input
            required
            type="date"
            value={draft.date}
            onChange={(e) => set({ date: e.target.value })}
          />
        </Field>
        <Field label="Compte financier">
          <select
            value={draft.accountId || 'principal'}
            onChange={(e) => set({ accountId: e.target.value })}
          >
            {data.accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Mode de paiement">
          <select
            value={draft.payment}
            onChange={(e) => set({ payment: e.target.value, cardId: '' })}
          >
            {payments.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Field>
        <details
          className="wide advanced-fields"
          open={Boolean(
            item?.cardId ||
              item?.merchant ||
              item?.sender ||
              item?.beneficiary ||
              item?.time ||
              item?.reference ||
              item?.description,
          )}
        >
          <summary>Options avancées</summary>
          <div className="form-grid">
            {draft.payment === payments[1] && (
              <Field label="Carte associée (facultative)">
                <select
                  value={draft.cardId || ''}
                  onChange={(e) => set({ cardId: e.target.value })}
                >
                  <option value="">Aucune carte</option>
                  {data.cards
                    .filter((card) => !card.archived || card.id === item?.cardId)
                    .map((card) => (
                      <option key={card.id} value={card.id}>
                        {card.name} · {card.digits}
                        {card.archived ? ' (archivée)' : ''}
                      </option>
                    ))}
                </select>
              </Field>
            )}
            {party && (
              <Field
                label={
                  (draft.operation === 'withdrawal'
                    ? 'Distributeur ou établissement'
                    : draft.operation === 'subscription'
                      ? 'Service'
                      : partyLabels[party]) + ' (facultatif)'
                }
              >
                <input
                  maxLength={100}
                  value={draft[party] || ''}
                  list={party === 'merchant' ? merchantList : undefined}
                  onChange={(e) => set({ [party]: e.target.value })}
                />
              </Field>
            )}
            {party === 'merchant' && (
              <>
                <datalist id={merchantList}>
                  {[...merchants, ...data.merchants].map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                <label className="check wide">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />{' '}
                  Mémoriser ce nom dans mes suggestions
                </label>
              </>
            )}
            <Field label="Heure (facultative)">
              <input
                type="time"
                value={draft.time || ''}
                onChange={(e) => set({ time: e.target.value })}
              />
            </Field>
            <Field label="Référence (facultative)">
              <input
                maxLength={100}
                value={draft.reference || ''}
                onChange={(e) => set({ reference: e.target.value })}
              />
            </Field>
            <Field label="Description (facultative)" wide>
              <textarea
                rows="2"
                maxLength={500}
                value={draft.description}
                onChange={(e) => set({ description: e.target.value })}
              />
            </Field>
          </div>
        </details>
        <div className="wide modal-actions">
          <button className="button secondary" type="button" onClick={onClose}>
            Annuler
          </button>
          <button className="button primary">Enregistrer</button>
        </div>
      </form>
    </Modal>
  )
}
