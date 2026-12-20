import { useState } from 'react'
import { useFinance } from '../../hooks/useFinance.js'
import { minor, integer } from '../../utils/amounts.js'
import { Field, EditorActions } from '../common/Field.jsx'
import { Modal } from '../common/Modal.jsx'

export function PlanningEditor({ collection, item, onClose }) {
  const { data, save } = useFinance()
  const [error, setError] = useState('')
  const isAccount = collection === 'accounts'
  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    if (!name) {
      setError('Saisissez un nom.')
      return
    }
    let changes = { name }
    if (!isAccount) {
      const amount = minor(fields.get('amount'))
      if (!integer(amount)) {
        setError('Saisissez un montant positif en MAD.')
        return
      }
      changes = {
        name,
        amount,
        dueDay: Number(fields.get('dueDay')),
        start: fields.get('start'),
        category: fields.get('category'),
        accountId: fields.get('account'),
      }
    }
    if (
      save((current) => {
        if (!current[collection].some((row) => row.id === item.id))
          throw new Error('Cet élément a été supprimé.')
        return {
          ...current,
          [collection]: current[collection].map((row) =>
            row.id === item.id ? { ...row, ...changes } : row,
          ),
        }
      }, 'Modification enregistrée.')
    )
      onClose()
  }
  return (
    <Modal title={isAccount ? 'Modifier le compte' : 'Modifier l’abonnement'} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        {error && (
          <p className="form-error wide" role="alert">
            {error}
          </p>
        )}
        <Field label="Nom" wide>
          <input name="name" required maxLength={isAccount ? 60 : 100} defaultValue={item.name} />
        </Field>
        {!isAccount && (
          <>
            <Field label="Montant en MAD">
              <input name="amount" inputMode="decimal" required defaultValue={item.amount / 100} />
            </Field>
            <Field label="Jour du mois">
              <input
                type="number"
                name="dueDay"
                min="1"
                max="31"
                required
                defaultValue={item.dueDay}
              />
            </Field>
            <Field label="Date de début">
              <input type="date" name="start" required defaultValue={item.start} />
            </Field>
            <Field label="Catégorie">
              <select name="category" defaultValue={item.category}>
                {data.categories
                  .filter((c) => c.type === 'expense')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Compte">
              <select name="account" defaultValue={item.accountId}>
                {data.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </Field>
            <p className="muted wide">Les échéances déjà enregistrées restent inchangées.</p>
          </>
        )}
        <EditorActions onClose={onClose} />
      </form>
    </Modal>
  )
}
