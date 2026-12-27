import { translate } from '../../i18n/language.js'
import { useId, useState } from 'react'
import { useFinance } from '../../hooks/useFinance.js'
import { openingBalanceInput, openingBalanceMinor } from '../../utils/amounts.js'
import { balanceFits } from '../../utils/calculations.js'
import { EditorActions } from '../common/Field.jsx'
import { OpeningBalanceField } from '../common/OpeningBalanceField.jsx'
import { Modal } from '../common/Modal.jsx'

export function OpeningBalanceDialog({ onClose }) {
  const { data, save } = useFinance()
  const [error, setError] = useState('')
  const errorId = useId()

  function submit(event) {
    event.preventDefault()
    const amount = openingBalanceMinor(new FormData(event.currentTarget).get('openingBalance'))
    if (!Number.isSafeInteger(amount)) {
      setError(translate('Saisissez un montant valide en MAD, avec deux décimales au maximum.'))
      return
    }
    if (!balanceFits(amount, data.transactions)) {
      setError(translate('Ce montant dépasse la limite de calcul avec vos transactions actuelles.'))
      return
    }
    if (save((current) => ({ ...current, openingBalance: amount }), 'Solde initial enregistré.'))
      onClose()
  }

  return (
    <Modal title={translate('Modifier le solde initial')} onClose={onClose}>
      <form className="form-grid" onSubmit={submit} onChange={() => setError('')}>
        <p className="muted wide">
          {translate(
            'Le solde total correspond au solde initial, augmenté des revenus et diminué des dépenses. Le solde initial est exclu des budgets et du taux d’épargne.',
          )}
        </p>
        <OpeningBalanceField
          defaultValue={openingBalanceInput(data.openingBalance)}
          errorId={error ? errorId : undefined}
          autoFocus
        />
        {error && (
          <p className="form-error wide" id={errorId} role="alert">
            {error}
          </p>
        )}
        <EditorActions onClose={onClose} />
      </form>
    </Modal>
  )
}
