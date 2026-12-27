import { translate } from '../../i18n/language.js'
import { merchants, partyLabels } from '../../data/merchants.js'
import { payments } from '../../data/catalogs.js'
import { Field } from '../common/Field.jsx'

export function TransactionAdvancedFields({
  item,
  draft,
  set,
  data,
  party,
  merchantList,
  remember,
  setRemember,
}) {
  return (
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
      <summary>{translate('Options avancées')}</summary>
      <div className="form-grid">
        {draft.payment === payments[1] && (
          <Field label={translate('Carte associée (facultative)')}>
            <select value={draft.cardId || ''} onChange={(e) => set({ cardId: e.target.value })}>
              <option value="">{translate('Aucune carte')}</option>
              {data.cards
                .filter((card) => !card.archived || card.id === item?.cardId)
                .map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.name} · {card.digits}
                    {card.archived ? translate(' (archivée)') : ''}
                  </option>
                ))}
            </select>
          </Field>
        )}
        {party && (
          <Field
            label={
              (draft.operation === 'withdrawal'
                ? translate('Distributeur ou établissement')
                : draft.operation === 'subscription'
                  ? translate('Service')
                  : partyLabels[party]) + translate(' (facultatif)')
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
              {translate('Mémoriser ce nom dans mes suggestions')}
            </label>
          </>
        )}
        <Field label={translate('Heure (facultative)')}>
          <input
            type="time"
            value={draft.time || ''}
            onChange={(e) => set({ time: e.target.value })}
          />
        </Field>
        <Field label={translate('Référence (facultative)')}>
          <input
            maxLength={100}
            value={draft.reference || ''}
            onChange={(e) => set({ reference: e.target.value })}
          />
        </Field>
        <Field label={translate('Description (facultative)')} wide>
          <textarea
            rows="2"
            maxLength={500}
            value={draft.description}
            onChange={(e) => set({ description: e.target.value })}
          />
        </Field>
      </div>
    </details>
  )
}
