import { translate } from '../../i18n/language.js'
import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { avatarChoices, avatarColors } from '../../data/avatars.js'
import { prepareAvatar, photoTypes } from '../../services/avatarService.js'
import { useFinance } from '../../hooks/useFinance.js'
import { Field } from './Field.jsx'
import { UserAvatar } from './UserAvatar.jsx'

const colorLabels = {
  blue: 'Bleu',
  teal: 'Turquoise',
  violet: 'Violet',
  rose: 'Rose',
  slate: 'Ardoise',
  gold: 'Or',
}
export function AvatarEditor({ name, avatar }) {
  const { save } = useFinance()
  const [draft, setDraft] = useState(avatar)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function loadPhoto(event) {
    const input = event.currentTarget
    const file = input.files[0]
    input.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const photo = await prepareAvatar(file)
      setDraft((current) => ({ ...current, photo }))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      className="avatar-editor form-grid"
      onSubmit={(event) => {
        event.preventDefault()
        if (save((d) => ({ ...d, avatar: draft }), 'Avatar enregistré.')) setError('')
      }}
    >
      <div className="avatar-preview wide">
        <UserAvatar name={name} avatar={draft} large />
        <div>
          <strong>{translate('Aperçu du profil')}</strong>
          <small>{translate('Photo recadrée au centre et conservée dans ce navigateur.')}</small>
        </div>
      </div>
      <Field label={translate('Style de l’avatar')}>
        <select
          disabled={busy}
          value={draft.kind}
          onChange={(e) => setDraft({ ...draft, kind: e.target.value, photo: '' })}
        >
          {Object.entries(avatarChoices).map(([key, label]) => (
            <option key={key} value={key}>
              {translate(label)}
            </option>
          ))}
        </select>
      </Field>
      <Field label={translate('Couleur de fond')}>
        <select
          disabled={busy}
          value={draft.color}
          onChange={(e) => setDraft({ ...draft, color: e.target.value })}
        >
          {Object.keys(avatarColors).map((key) => (
            <option key={key} value={key}>
              {translate(colorLabels[key])}
            </option>
          ))}
        </select>
      </Field>
      <div className="settings-actions wide">
        <label className="button secondary file-button">
          <ImagePlus size={16} /> {translate('Importer une photo')}
          <input
            type="file"
            aria-label={translate('Importer une photo')}
            accept={photoTypes.join(',')}
            disabled={busy}
            onChange={loadPhoto}
          />
        </label>
        {draft.photo && (
          <button
            type="button"
            className="button secondary"
            disabled={busy}
            onClick={() => setDraft({ ...draft, photo: '' })}
          >
            {translate('Retirer la photo')}
          </button>
        )}
      </div>
      {busy && (
        <p role="status" className="muted wide">
          {translate('Préparation de la photo…')}
        </p>
      )}
      {error && (
        <p className="form-error wide" role="alert">
          {translate(error)}
        </p>
      )}
      <div className="wide">
        <button className="button primary" disabled={busy}>
          {translate('Enregistrer l’avatar')}
        </button>
      </div>
    </form>
  )
}
