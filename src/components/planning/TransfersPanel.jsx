import { translate } from '../../i18n/language.js'
import { Field } from '../common/Field.jsx'
import { day } from '../../utils/dates.js'
import { integer, minor } from '../../utils/amounts.js'

export function TransfersPanel({ data, add, accounts, accountLabel, format, setRemoval }) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>{translate('Transferts internes')}</h2>
      </div>
      <p className="muted">
        {translate(
          'Un transfert modifie les deux comptes et laisse les revenus, les dépenses et le solde global inchangés.',
        )}
      </p>
      {data.accounts.length < 2 ? (
        <p>{translate('Ajoutez un deuxième compte pour enregistrer un transfert.')}</p>
      ) : (
        <form
          className="form-grid"
          onSubmit={(event) =>
            add(event, 'transfers', (fields) => {
              const from = fields.get('from'),
                to = fields.get('to'),
                amount = minor(fields.get('amount'))
              if (from === to || !integer(amount))
                throw new Error(
                  translate('Choisissez deux comptes distincts et un montant positif.'),
                )
              return { from, to, amount, date: fields.get('date') }
            })
          }
        >
          <Field label={translate('Depuis')}>
            <select name="from">{accounts}</select>
          </Field>
          <Field label={translate('Vers')}>
            <select name="to" defaultValue={data.accounts[1]?.id}>
              {accounts}
            </select>
          </Field>
          <Field label={translate('Montant en MAD')}>
            <input name="amount" required inputMode="decimal" />
          </Field>
          <Field label={translate('Date du transfert')}>
            <input name="date" type="date" required defaultValue={day()} />
          </Field>
          <div className="wide">
            <button className="button primary">{translate('Enregistrer le transfert')}</button>
          </div>
        </form>
      )}
      {data.transfers
        .slice(-5)
        .reverse()
        .map((t) => (
          <div className="rate-row planning-transfer" key={t.id}>
            <span>
              {accountLabel(t.from)} → {accountLabel(t.to)}
            </span>
            <strong>{format(t.amount)}</strong>
            <button
              className="button secondary"
              onClick={() =>
                setRemoval({
                  collection: 'transfers',
                  id: t.id,
                  label: translate('ce transfert'),
                })
              }
            >
              {translate('Supprimer')}
            </button>
          </div>
        ))}
    </section>
  )
}
