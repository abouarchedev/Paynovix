import { translate } from '../../i18n/language.js'
import { Target } from 'lucide-react'
import { Field } from '../common/Field.jsx'
import { minor, openingBalanceMinor } from '../../utils/amounts.js'

export function SavingsGoalsPanel({ data, setError, save, format, setRemoval, add }) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>
          <Target size={18} /> {translate('Objectifs d’épargne')}
        </h2>
      </div>
      <p className="muted">
        {translate(
          'Les montants suivis ici sont indicatifs et ne déplacent pas le solde de vos comptes.',
        )}
      </p>
      {data.goals.map((goal) => (
        <form
          className="form-grid planning-form"
          key={goal.id}
          onSubmit={(event) => {
            event.preventDefault()
            const saved = openingBalanceMinor(new FormData(event.currentTarget).get('saved'))
            if (!Number.isSafeInteger(saved) || saved < 0 || saved > goal.target) {
              setError(translate('Le montant épargné doit être compris entre zéro et la cible.'))
              return
            }
            if (
              save(
                (current) => ({
                  ...current,
                  goals: current.goals.map((item) =>
                    item.id === goal.id ? { ...item, saved } : item,
                  ),
                }),
                'Objectif mis à jour.',
              )
            )
              setError('')
          }}
        >
          <div className="wide">
            <strong>{goal.name}</strong>
            <p>
              {format(goal.saved)} / {format(goal.target)}
            </p>
            {!data.settings.hideAmounts && (
              <progress
                aria-label={translate('Progression de ') + goal.name}
                value={goal.saved}
                max={goal.target}
              />
            )}
          </div>
          {!data.settings.hideAmounts && (
            <>
              <Field label={translate('Épargné à ce jour (MAD)')}>
                <input name="saved" inputMode="decimal" required defaultValue={goal.saved / 100} />
              </Field>
              <div className="settings-actions">
                <button className="button secondary">{translate('Mettre à jour')}</button>
              </div>
            </>
          )}
          <div className="wide">
            <button
              type="button"
              className="button secondary"
              onClick={() =>
                setRemoval({
                  collection: 'goals',
                  id: goal.id,
                  label: translate('cet objectif'),
                })
              }
            >
              {translate('Supprimer')}
            </button>
          </div>
        </form>
      ))}
      <form
        className="form-grid planning-form"
        onSubmit={(event) =>
          add(event, 'goals', (fields) => ({
            name: fields.get('name').trim(),
            target: minor(fields.get('target')),
            saved: 0,
          }))
        }
      >
        <Field label={translate('Nom de l’objectif')}>
          <input name="name" required maxLength={60} />
        </Field>
        <Field label={translate('Cible en MAD')}>
          <input name="target" inputMode="decimal" required />
        </Field>
        <div className="wide">
          <button className="button primary">{translate('Ajouter l’objectif')}</button>
        </div>
      </form>
    </section>
  )
}
