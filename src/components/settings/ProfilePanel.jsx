import { useState } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../../hooks/useAuth.js'
import { updateProfile } from '../../services/authService.js'
import { translate } from '../../i18n/language.js'
import { Field } from '../common/Field.jsx'

export function ProfilePanel() {
  const { user, setUser } = useAuth()
  const [profileError, setProfileError] = useState('')
  function profileSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setProfileError('')
    try {
      setUser(updateProfile(user.id, fields.get('name'), fields.get('email')))
      toast.success(translate('Profil enregistré.'))
    } catch (error) {
      setProfileError(error.message)
    }
  }
  return (
    <section id="profil" className="panel compact-panel">
      <div className="panel-title">
        <h2>{translate('Mon profil')}</h2>
      </div>
      {user.demo ? (
        <p className="muted">
          {translate(
            'Vous utilisez le compte de démonstration. Déconnectez-vous pour créer un compte personnel.',
          )}
        </p>
      ) : (
        <form className="form-grid" onSubmit={profileSubmit}>
          <Field label={translate('Nom complet')} wide>
            <input
              required
              name="name"
              autoComplete="name"
              defaultValue={user.name}
              maxLength={70}
            />
          </Field>
          <Field label={translate('Adresse e-mail')} wide>
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              defaultValue={user.email}
              maxLength={254}
            />
          </Field>
          {profileError && (
            <p role="alert" className="form-error wide">
              {translate(profileError)}
            </p>
          )}
          <div className="wide">
            <button className="button primary">{translate('Enregistrer le profil')}</button>
          </div>
        </form>
      )}
    </section>
  )
}
