import { translate } from '../../i18n/language.js'
import { defaultDashboardHidden } from '../../data/preferences.js'

export function DashboardPreferencesPanel({ settings, save }) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>{translate('Tableau de bord')}</h2>
      </div>
      {Object.entries({
        card: translate('Carte principale'),
        recent: translate('Transactions récentes'),
        budgets: translate('Budget mensuel'),
        rates: translate('Taux de change'),
        categories: translate('Dépenses par catégorie'),
        summary: translate('Résumé financier'),
      }).map(([key, label]) => (
        <label className="setting-switch" key={key}>
          <span>
            <strong>{label}</strong>
          </span>
          <input
            className="theme-switch"
            type="checkbox"
            role="switch"
            checked={!(settings.dashboardHidden ?? defaultDashboardHidden).includes(key)}
            onChange={(e) => {
              const show = e.target.checked
              save((current) => {
                const hidden = current.settings.dashboardHidden ?? defaultDashboardHidden
                return {
                  ...current,
                  settings: {
                    ...current.settings,
                    dashboardHidden: show
                      ? hidden.filter((item) => item !== key)
                      : [...new Set([...hidden, key])],
                  },
                }
              })
            }}
          />
        </label>
      ))}
    </section>
  )
}
