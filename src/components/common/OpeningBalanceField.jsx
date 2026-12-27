import { translate } from '../../i18n/language.js'
import { useId } from 'react'
import { Field } from './Field.jsx'

export function OpeningBalanceField({ defaultValue = '0', errorId, autoFocus = false }) {
  const hintId = useId()
  return (
    <div className="wide">
      <Field label={translate('Solde initial (MAD)')}>
        <input
          name="openingBalance"
          type="text"
          inputMode="decimal"
          defaultValue={defaultValue}
          required
          autoFocus={autoFocus}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId ? hintId + ' ' + errorId : hintId}
        />
      </Field>
      <small className="muted" id={hintId}>
        {translate('Indiquez votre solde de départ. Un montant négatif est accepté.')}
      </small>
    </div>
  )
}
