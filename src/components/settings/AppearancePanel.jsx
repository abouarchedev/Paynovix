import { translate } from '../../i18n/language.js'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowRight } from 'lucide-react'
import { Field } from '../common/Field.jsx'
import { CurrencyOptions } from '../common/CurrencyOptions.jsx'

export function AppearancePanel({ settings, settingsChange, rates }) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>{translate('Apparence et devise')}</h2>
      </div>
      <label className="setting-switch">
        <span>
          <strong>{translate('Mode sombre')}</strong>
          <small>{translate('Appliquer le thème sombre à Paynovix.')}</small>
        </span>
        <input
          className="theme-switch"
          type="checkbox"
          role="switch"
          checked={settings.theme === 'dark'}
          onChange={(e) => settingsChange({ theme: e.target.checked ? 'dark' : 'light' })}
        />
      </label>
      <Field label={translate('Devise d’affichage')}>
        <select
          value={settings.currency}
          onChange={(e) => {
            const currency = e.target.value
            settingsChange({ currency })
            if (!rates[currency])
              toast.info(
                translate('Taux indisponible. Les montants restent affichésettings en MAD.'),
              )
          }}
        >
          <CurrencyOptions />
        </select>
      </Field>
      {!rates[settings.currency] && (
        <p className="muted">
          {translate('Le taux')} {settings.currency}{' '}
          {translate('est indisponible. Les montants sont affichésettings en MAD.')}
        </p>
      )}
      <label className="setting-switch">
        <span>
          <strong>{translate('Masquer les montants')}</strong>
          <small>
            {translate(
              'Protège l’affichage des soldes et des graphiques. Les formulaires ouverts et les exports contiennent les montants réels.',
            )}
          </small>
        </span>
        <input
          className="theme-switch"
          type="checkbox"
          role="switch"
          checked={Boolean(settings.hideAmounts)}
          onChange={(e) => settingsChange({ hideAmounts: e.target.checked })}
        />
      </label>
      <Link className="text-link" to="/carte">
        {translate('Gérer mes cartes')} <ArrowRight size={16} />
      </Link>
    </section>
  )
}
