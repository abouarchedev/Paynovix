import { toast } from 'react-toastify'
import { validateBackup } from '../../utils/validators.js'
import { translate } from '../../i18n/language.js'
import { Download, FlaskConical, Trash2, Upload } from 'lucide-react'
import { download } from '../../utils/export.js'
import { demoData } from '../../data/demoData.js'
import { initialData } from '../../data/initialData.js'

export function BackupPanel({ user, data, setPending, settings }) {
  async function importData(event) {
    const input = event.currentTarget
    const file = input.files[0]
    input.value = ''
    if (!file) return
    try {
      if (file.size > 10_000_000)
        throw new Error(translate('Le fichier dépasse la limite de 10 Mo.'))
      let parsed
      try {
        parsed = JSON.parse(await file.text())
      } catch {
        throw new Error(translate('Le fichier JSON est illisible.'))
      }
      const next = validateBackup(parsed, user.id)
      setPending({
        title: translate('Importer cette sauvegarde ?'),
        text: translate(
          'La sauvegarde remplacera les données financières et les préférences de ce compte.',
        ),
        label: translate('Importer'),
        next,
        message: translate('Sauvegarde importée.'),
      })
    } catch (error) {
      toast.error(translate(error.message))
    }
  }
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>{translate('Données personnelles et sauvegarde')}</h2>
      </div>
      <p className="muted">
        {translate(
          'La sauvegarde contient votre profil public, vos transactions, vos catégories, vos budgets, vos cartes, votre avatar, votre solde initial et vos préférences.',
        )}
      </p>
      <div className="settings-actions">
        <button
          className="button secondary"
          onClick={() =>
            download(
              'paynovix-sauvegarde.json',
              JSON.stringify(
                { version: 1, profile: { name: user.name, email: user.email }, data },
                null,
                2,
              ),
              'application/json',
            )
          }
        >
          <Download size={17} /> {translate('Exporter en JSON')}
        </button>
        <label className="button secondary file-button">
          <Upload size={17} /> {translate('Importer une sauvegarde')}
          <input
            type="file"
            accept=".json,application/json"
            aria-label={translate('Importer une sauvegarde JSON')}
            onChange={importData}
          />
        </label>
        <button
          className="button secondary"
          onClick={() =>
            setPending({
              title: translate('Charger les données de démonstration ?'),
              text: translate(
                'Les transactions, catégories, budgets, cartes et éléments de planification seront remplacés par les données de démonstration.',
              ),
              label: translate('Charger'),
              next: {
                ...demoData(user.id),
                openingBalance: data.openingBalance,
                settings,
                avatar: data.avatar,
                merchants: data.merchants,
              },
              message: translate('Données de démonstration chargées.'),
            })
          }
        >
          <FlaskConical size={17} /> {translate('Charger les données de démonstration')}
        </button>
      </div>
      <div className="settings-danger">
        <h3>{translate('Réinitialisation')}</h3>
        <button
          className="button secondary danger-text"
          onClick={() =>
            setPending({
              title: translate('Réinitialiser les données financières ?'),
              text: translate(
                'Cette opération effacera les transactions, les budgets, les catégories personnalisées et la planification de ce compte.',
              ),
              label: translate('Réinitialiser'),
              next: {
                ...initialData(data.openingBalance),
                settings,
                avatar: data.avatar,
                merchants: data.merchants,
                cards: data.cards,
                primaryCardId: data.primaryCardId,
              },
              message: translate('Données financières réinitialisées.'),
            })
          }
        >
          <Trash2 size={17} /> {translate('Réinitialiser les données financières')}
        </button>
      </div>
    </section>
  )
}
