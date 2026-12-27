import { categoryName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { Repeat2 } from 'lucide-react'
import { Field } from '../common/Field.jsx'
import { day, dateLabel } from '../../utils/dates.js'
import { minor } from '../../utils/amounts.js'
import { plannedDate, recordSubscription } from '../../utils/planning.js'

export function SubscriptionsPanel({
  data,
  month,
  format,
  save,
  setEditor,
  setRemoval,
  add,
  options,
  accounts,
}) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>
          <Repeat2 size={18} /> {translate('Abonnements')}
        </h2>
      </div>
      <p className="muted">
        {translate(
          'Les échéances sont comptabilisées sur demande, une fois par abonnement et par mois.',
        )}
      </p>
      {data.subscriptions.map((s) => {
        const due = plannedDate(month, s.dueDay)
        const stopped = Boolean(s.stoppedOn && due >= s.stoppedOn)
        const posted = s.posted.includes(month)
        return (
          <div className="planning-form" key={s.id}>
            <strong>{s.name}</strong>
            <p>
              {format(s.amount)} · {dateLabel(due)}
            </p>
            <div className="settings-actions">
              <button
                className="button secondary"
                disabled={posted || stopped || due > day() || due < s.start}
                onClick={() =>
                  save(
                    (current) => recordSubscription(current, s.id, month),
                    'Échéance enregistrée.',
                  )
                }
              >
                {posted
                  ? translate('Échéance enregistrée')
                  : stopped
                    ? translate('Abonnement arrêté')
                    : translate('Enregistrer l’échéance')}
              </button>
              <button
                className="button secondary"
                onClick={() => setEditor({ collection: 'subscriptions', item: s })}
              >
                {translate('Modifier')}
              </button>
              {!s.stoppedOn && (
                <button
                  className="button secondary"
                  onClick={() =>
                    setRemoval({
                      collection: 'subscriptions',
                      id: s.id,
                      label: translate('cet abonnement'),
                    })
                  }
                >
                  {translate('Arrêter')}
                </button>
              )}
              {s.stoppedOn && (
                <button
                  className="button secondary"
                  onClick={() =>
                    save(
                      (current) => ({
                        ...current,
                        subscriptions: current.subscriptions.map((item) =>
                          item.id === s.id ? { ...item, stoppedOn: null } : item,
                        ),
                      }),
                      'Abonnement repris.',
                    )
                  }
                >
                  {translate('Reprendre')}
                </button>
              )}
            </div>
          </div>
        )
      })}
      <form
        className="form-grid planning-form"
        onSubmit={(event) =>
          add(event, 'subscriptions', (fields) => ({
            name: fields.get('name').trim(),
            amount: minor(fields.get('amount')),
            dueDay: Number(fields.get('dueDay')),
            start: fields.get('start'),
            category: fields.get('category'),
            accountId: fields.get('account'),
            posted: [],
          }))
        }
      >
        <Field label={translate('Nom de l’abonnement')}>
          <input name="name" required maxLength={100} />
        </Field>
        <Field label={translate('Montant en MAD')}>
          <input name="amount" required inputMode="decimal" />
        </Field>
        <Field label={translate('Jour du mois')}>
          <input name="dueDay" required type="number" min="1" max="31" defaultValue="1" />
        </Field>
        <Field label={translate('Date de début')}>
          <input name="start" required type="date" defaultValue={day()} />
        </Field>
        <Field label={translate('Catégorie')}>
          <select name="category" required>
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryName(c)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={translate('Compte')}>
          <select name="account">{accounts}</select>
        </Field>
        <div className="wide">
          <button className="button primary" disabled={!options.length}>
            {translate('Ajouter l’abonnement')}
          </button>
        </div>
      </form>
    </section>
  )
}
