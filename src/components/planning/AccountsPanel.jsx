import { accountName } from '../../i18n/categoryName.js'
import { translate } from '../../i18n/language.js'
import { Landmark } from 'lucide-react'
import { Field } from '../common/Field.jsx'
import { canDeleteAccount } from '../../utils/planning.js'

export function AccountsPanel({ data, format, balances, setEditor, setRemoval, add }) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>
          <Landmark size={18} /> {translate('Comptes financiers')}
        </h2>
      </div>
      {data.accounts.map((account) => (
        <div className="rate-row planning-transfer" key={account.id}>
          <span>{accountName(account)}</span>
          <strong>{format(balances.get(account.id))}</strong>
          <div className="settings-actions">
            <button
              className="button secondary"
              onClick={() => setEditor({ collection: 'accounts', item: account })}
            >
              {translate('Modifier')}
            </button>
            {canDeleteAccount(data, account.id) && (
              <button
                className="button secondary"
                onClick={() =>
                  setRemoval({ collection: 'accounts', id: account.id, label: account.name })
                }
              >
                {translate('Supprimer')}
              </button>
            )}
          </div>
        </div>
      ))}
      <form
        className="form-grid planning-form"
        onSubmit={(event) =>
          add(event, 'accounts', (fields) => ({ name: fields.get('name').trim() }))
        }
      >
        <Field label={translate('Nom du compte')} wide>
          <input name="name" required maxLength={60} />
        </Field>
        <div className="wide">
          <button className="button primary">{translate('Ajouter le compte')}</button>
        </div>
      </form>
    </section>
  )
}
