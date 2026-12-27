import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MoonStar,
  Nfc,
  Sun,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { login, openDemo, readUserRegistryRaw, register } from '../services/authService.js'
import { LanguageSelect } from '../components/common/LanguageSelect.jsx'
import { Brand } from '../components/common/Brand.jsx'
import { Checkbox } from '../components/common/Checkbox.jsx'
import { IconButton } from '../components/common/IconButton.jsx'
import { OpeningBalanceField } from '../components/common/OpeningBalanceField.jsx'
import { download } from '../utils/export.js'
import { Field } from '../components/common/Field.jsx'

export default function AuthPage({ signup = false }) {
  const { user, setUser, registryError } = useAuth()
  const { state } = useLocation()
  const [tone, setTone] = useState(
    () =>
      state?.authTone ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace />
  async function submit(e) {
    e.preventDefault()
    const values = new FormData(e.currentTarget)
    setError('')
    setBusy(true)
    try {
      const password = values.get('password')
      if (signup && password !== values.get('confirmation'))
        throw new Error(translate('Les mots de passe doivent correspondre.'))
      const next = signup
        ? await register(
            values.get('name'),
            values.get('email'),
            password,
            values.get('openingBalance'),
          )
        : await login(values.get('email'), password, values.has('remember'))
      setUser(next)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth-shell" data-auth-tone={tone}>
      <section className="auth-left">
        <div className="auth-form">
          <div className="auth-form-top">
            <Brand />
            <div className="auth-options">
              <LanguageSelect />
              <IconButton
                className="auth-theme"
                icon={tone === 'dark' ? Sun : MoonStar}
                label={
                  tone === 'dark'
                    ? translate('Activer le mode clair')
                    : translate('Activer le mode sombre')
                }
                onClick={() => setTone(tone === 'dark' ? 'light' : 'dark')}
              />
            </div>
          </div>
          <header className="auth-heading">
            <h1>{signup ? translate('Créer un compte') : translate('Bienvenue sur Paynovix')}</h1>
            <p>
              {signup
                ? translate('Commencez à suivre vos finances personnelles.')
                : translate('Retrouvez vos dépenses, vos revenus et vos budgets.')}
            </p>
          </header>
          {registryError && (
            <div className="auth-registry-error">
              <p role="alert" className="form-error">
                {translate(registryError)}
              </p>
              <button
                className="button secondary"
                onClick={() => {
                  try {
                    const raw = readUserRegistryRaw()
                    if (raw !== null) download('paynovix-registre-local.txt', raw, 'text/plain')
                    else setError(translate('Aucun registre local disponible.'))
                  } catch {
                    setError(translate('Le navigateur empêche le téléchargement du registre.'))
                  }
                }}
              >
                {translate('Télécharger le registre brut')}
              </button>
              <p className="muted">
                {translate(
                  'Ce fichier contient les empreintes des mots de passe. Conservez-le en privé.',
                )}
              </p>
            </div>
          )}
          <form onSubmit={submit} aria-busy={busy}>
            {signup && (
              <Field label={translate('Nom complet')}>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={70}
                  autoComplete="name"
                  placeholder={translate('Votre nom complet')}
                />
              </Field>
            )}
            <Field label={translate('Adresse e-mail')}>
              <span className="auth-input">
                <Mail size={17} strokeWidth={1.75} aria-hidden="true" />
                <input
                  name="email"
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  required
                  placeholder="vous@exemple.ma"
                />
              </span>
            </Field>
            <div className="field">
              <label htmlFor="auth-password">{translate('Mot de passe')}</label>
              <span className="password-input auth-input">
                <LockKeyhole size={17} strokeWidth={1.75} aria-hidden="true" />
                <input
                  id="auth-password"
                  name="password"
                  aria-describedby={error ? 'auth-error' : undefined}
                  type={visible ? 'text' : 'password'}
                  maxLength={128}
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  required
                  placeholder={
                    signup
                      ? translate('8 caractères, une lettre et un chiffre')
                      : translate('Votre mot de passe')
                  }
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-controls={signup ? 'auth-password auth-confirmation' : 'auth-password'}
                  aria-label={
                    visible
                      ? translate('Masquer le mot de passe')
                      : translate('Afficher le mot de passe')
                  }
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </div>
            {signup ? (
              <Field label={translate('Confirmer le mot de passe')}>
                <input
                  id="auth-confirmation"
                  name="confirmation"
                  type={visible ? 'text' : 'password'}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                />
              </Field>
            ) : (
              <Checkbox name="remember">{translate('Se souvenir de moi')}</Checkbox>
            )}
            {signup && <OpeningBalanceField />}
            {error && (
              <p id="auth-error" role="alert" className="form-error">
                <CircleAlert size={16} aria-hidden="true" />
                <span>{translate(error)}</span>
              </p>
            )}
            <button className="button primary" disabled={busy}>
              {busy
                ? translate('Patientez…')
                : signup
                  ? translate('Créer mon compte')
                  : translate('Se connecter')}
              {busy ? (
                <span className="button-spinner" aria-hidden="true" />
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
          </form>
          <p className="auth-switch">
            {signup ? (
              <>
                {translate('Déjà un compte ?')}{' '}
                <Link to="/connexion" state={{ authTone: tone }}>
                  {translate('Se connecter')}
                </Link>
              </>
            ) : (
              <>
                {translate('Première visite ?')}{' '}
                <Link to="/inscription" state={{ authTone: tone }}>
                  {translate('Créer un compte')}
                </Link>
              </>
            )}
          </p>
          <button
            className="button secondary demo-button"
            disabled={busy}
            onClick={() => {
              try {
                setUser(openDemo())
              } catch (error) {
                setError(error.message)
              }
            }}
          >
            {translate('Explorer la démonstration')} <ArrowRight size={17} />
          </button>
        </div>
      </section>
      <aside
        className="auth-visual d-none d-md-grid"
        aria-label={translate('Présentation de Paynovix')}
      >
        <div className="auth-visual-inner">
          <div>
            <h2>
              {translate('Vos finances,')}
              <br />
              <em>{translate('sous contrôle.')}</em>
            </h2>
            <p>{translate('Visualisez vos mouvements et suivez votre budget au même endroit.')}</p>
          </div>
          <div className="auth-art" aria-hidden="true">
            <span className="auth-orbit" />
            <span className="auth-orbit" />
            <span className="auth-orbit" />
            <div className="auth-bank">
              <div className="auth-bank-top">
                <Brand />
                <Nfc size={20} strokeWidth={1.65} />
              </div>
              <span className="chip" />
              <div className="auth-bank-bottom">
                <span className="auth-card-number">•••• •••• •••• 2027</span>
                <small>{translate('Carte virtuelle')}</small>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </main>
  )
}
