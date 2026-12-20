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
        throw new Error('Les mots de passe doivent correspondre.')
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
            <IconButton
              className="auth-theme"
              icon={tone === 'dark' ? Sun : MoonStar}
              label={tone === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
              onClick={() => setTone(tone === 'dark' ? 'light' : 'dark')}
            />
          </div>
          <header className="auth-heading">
            <h1>{signup ? 'Créer un compte' : 'Bienvenue sur Paynovix'}</h1>
            <p>
              {signup
                ? 'Commencez à suivre vos finances personnelles.'
                : 'Retrouvez vos dépenses, vos revenus et vos budgets.'}
            </p>
          </header>
          {registryError && (
            <div className="auth-registry-error">
              <p role="alert" className="form-error">
                {registryError}
              </p>
              <button
                className="button secondary"
                onClick={() => {
                  try {
                    const raw = readUserRegistryRaw()
                    if (raw !== null) download('paynovix-registre-local.txt', raw, 'text/plain')
                    else setError('Aucun registre local disponible.')
                  } catch {
                    setError('Le navigateur empêche le téléchargement du registre.')
                  }
                }}
              >
                Télécharger le registre brut
              </button>
              <p className="muted">
                Ce fichier contient les empreintes des mots de passe. Conservez-le en privé.
              </p>
            </div>
          )}
          <form onSubmit={submit} aria-busy={busy}>
            {signup && (
              <Field label="Nom complet">
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={70}
                  autoComplete="name"
                  placeholder="Votre nom complet"
                />
              </Field>
            )}
            <Field label="Adresse e-mail">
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
              <label htmlFor="auth-password">Mot de passe</label>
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
                    signup ? '8 caractères, une lettre et un chiffre' : 'Votre mot de passe'
                  }
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-controls={signup ? 'auth-password auth-confirmation' : 'auth-password'}
                  aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </div>
            {signup ? (
              <Field label="Confirmer le mot de passe">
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
              <Checkbox name="remember">Se souvenir de moi</Checkbox>
            )}
            {signup && <OpeningBalanceField />}
            {error && (
              <p id="auth-error" role="alert" className="form-error">
                <CircleAlert size={16} aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
            <button className="button primary" disabled={busy}>
              {busy ? 'Patientez…' : signup ? 'Créer mon compte' : 'Se connecter'}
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
                Déjà un compte ?{' '}
                <Link to="/connexion" state={{ authTone: tone }}>
                  Se connecter
                </Link>
              </>
            ) : (
              <>
                Première visite ?{' '}
                <Link to="/inscription" state={{ authTone: tone }}>
                  Créer un compte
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
            Explorer la démonstration <ArrowRight size={17} />
          </button>
        </div>
      </section>
      <aside className="auth-visual d-none d-md-grid" aria-label="Présentation de Paynovix">
        <div className="auth-visual-inner">
          <div>
            <h2>
              Vos finances,
              <br />
              <em>sous contrôle.</em>
            </h2>
            <p>Visualisez vos mouvements et suivez votre budget au même endroit.</p>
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
                <small>Carte virtuelle</small>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </main>
  )
}
