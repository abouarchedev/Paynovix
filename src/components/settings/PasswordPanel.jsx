import { useState } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../../hooks/useAuth.js'
import { changePassword } from '../../services/authService.js'
import { translate } from '../../i18n/language.js'
import { Field } from '../common/Field.jsx'

export function PasswordPanel() {
  const { user } = useAuth()
  const [passwordError, setPasswordError] = useState('')
  const [busy, setBusy] = useState(false)
  async function passwordSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    setPasswordError('')
    setBusy(true)
    try {
      if (fields.get('next') !== fields.get('confirmation'))
        throw new Error(translate('Les nouveaux mots de passe doivent correspondre.'))
      await changePassword(user.id, fields.get('current'), fields.get('next'))
      form.reset()
      toast.success(translate('Mot de passe modifié.'))
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>{translate('Changer le mot de passe')}</h2>
      </div>
      <form className="form-grid" onSubmit={passwordSubmit}>
        <Field label={translate('Mot de passe actuel')} wide>
          <input
            required
            name="current"
            type="password"
            autoComplete="current-password"
            maxLength={128}
          />
        </Field>
        <Field label={translate('Nouveau mot de passe')}>
          <input required name="next" type="password" autoComplete="new-password" maxLength={128} />
        </Field>
        <Field label={translate('Confirmation')}>
          <input
            required
            name="confirmation"
            type="password"
            autoComplete="new-password"
            maxLength={128}
          />
        </Field>
        {passwordError && (
          <p role="alert" className="form-error wide">
            {translate(passwordError)}
          </p>
        )}
        <div className="wide">
          <button className="button primary" disabled={busy}>
            {translate('Modifier le mot de passe')}
          </button>
        </div>
      </form>
    </section>
  )
}
