import { translate } from '../../i18n/language.js'
import { useState } from 'react'
import { Download, ShieldAlert, Upload } from 'lucide-react'
import { Brand } from '../common/Brand.jsx'
import { download } from '../../utils/export.js'

export function FinanceRecovery({ state, onRestore, onSignOut }) {
  const [error, setError] = useState('')
  async function restore(event) {
    const input = event.currentTarget
    const file = input.files[0]
    input.value = ''
    if (!file) return
    try {
      if (file.size > 10_000_000)
        throw new Error(translate('La sauvegarde dépasse la limite de 10 Mo.'))
      let parsed
      try {
        parsed = JSON.parse(await file.text())
      } catch {
        throw new Error(translate('La sauvegarde sélectionnée est illisible.'))
      }
      onRestore(parsed)
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <main className="recovery-shell">
      <section className="panel compact-panel" aria-labelledby="recovery-title">
        <Brand />
        <h1 id="recovery-title">
          <ShieldAlert size={24} aria-hidden="true" /> {translate('Récupération des données')}
        </h1>
        <p role="alert">{translate(state.error)}</p>
        <p className="muted">
          {translate(
            'Vous pouvez télécharger les données brutes ou restaurer une sauvegarde JSON valide. La restauration conserve une copie des données d’origine sur cet appareil.',
          )}
        </p>
        <div className="settings-actions">
          {state.raw !== null && (
            <button
              className="button secondary"
              onClick={() =>
                download('paynovix-donnees-brutes.txt', state.raw, 'text/plain;charset=utf-8')
              }
            >
              <Download size={17} /> {translate('Télécharger les données brutes')}
            </button>
          )}
          <label className="button primary file-button">
            <Upload size={17} /> {translate('Restaurer une sauvegarde')}
            <input
              type="file"
              aria-label={translate('Restaurer une sauvegarde')}
              accept=".json,application/json"
              onChange={restore}
            />
          </label>
          <button className="button secondary" onClick={onSignOut}>
            {translate('Se déconnecter')}
          </button>
        </div>
        {error && (
          <p role="alert" className="form-error">
            {translate(error)}
          </p>
        )}
      </section>
    </main>
  )
}
