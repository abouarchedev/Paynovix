import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowRight, Download, FlaskConical, Pencil, RefreshCw, Trash2, Upload } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { defaultDashboardHidden } from '../data/preferences.js'
import { useFinance } from '../hooks/useFinance.js'
import { useExchangeRates } from '../hooks/useExchangeRates.js'
import { updateProfile, changePassword } from '../services/authService.js'
import { validateBackup } from '../utils/validators.js'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { Field } from '../components/common/Field.jsx'
import { CurrencyOptions } from '../components/common/CurrencyOptions.jsx'
import { RateList } from '../components/dashboard/RateList.jsx'
import { download } from '../utils/export.js'
import { demoData } from '../data/demoData.js'
import { initialData } from '../data/initialData.js'
import { money } from '../utils/amounts.js'
import { OpeningBalanceDialog } from '../components/dashboard/OpeningBalanceDialog.jsx'
import { AvatarEditor } from '../components/common/AvatarEditor.jsx'
import { Confirm } from '../components/common/Modal.jsx'

export default function SettingsPage() {
  const { user, setUser, signOut } = useAuth()
  const { data, save, settingsChange } = useFinance()
  const { rates, refresh, loading } = useExchangeRates()
  const [editingOpening, setEditingOpening] = useState(false)
  const [pending, setPending] = useState(null)
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [busy, setBusy] = useState(false)
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#profil') document.getElementById('profil')?.scrollIntoView({ block: 'start' })
  }, [hash])
  const s = data.settings
  function profileSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setProfileError('')
    try {
      setUser(updateProfile(user.id, fields.get('name'), fields.get('email')))
      toast.success('Profil enregistré.')
    } catch (error) {
      setProfileError(error.message)
    }
  }
  async function passwordSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    setPasswordError('')
    setBusy(true)
    try {
      if (fields.get('next') !== fields.get('confirmation'))
        throw new Error('Les nouveaux mots de passe doivent correspondre.')
      await changePassword(user.id, fields.get('current'), fields.get('next'))
      form.reset()
      toast.success('Mot de passe modifié.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setBusy(false)
    }
  }
  async function importData(event) {
    const input = event.currentTarget
    const file = input.files[0]
    input.value = ''
    if (!file) return
    try {
      if (file.size > 10_000_000) throw new Error('Le fichier dépasse la limite de 10 Mo.')
      let parsed
      try {
        parsed = JSON.parse(await file.text())
      } catch {
        throw new Error('Le fichier JSON est illisible.')
      }
      const next = validateBackup(parsed, user.id)
      setPending({
        title: 'Importer cette sauvegarde ?',
        text: 'La sauvegarde remplacera les données financières et les préférences de ce compte.',
        label: 'Importer',
        next,
        message: 'Sauvegarde importée.',
      })
    } catch (error) {
      toast.error(error.message)
    }
  }
  return (
    <>
      <PageTitle
        title="Paramètres"
        text="Gérez votre profil, vos préférences et vos données."
        actions={
          <button className="button secondary" onClick={signOut}>
            Se déconnecter
          </button>
        }
      />
      <div className="settings-grid settings-sections">
        <section id="profil" className="panel compact-panel">
          <div className="panel-title">
            <h2>Mon profil</h2>
          </div>
          {user.demo ? (
            <p className="muted">
              Vous utilisez le compte de démonstration. Déconnectez-vous pour créer un compte
              personnel.
            </p>
          ) : (
            <form className="form-grid" onSubmit={profileSubmit}>
              <Field label="Nom complet" wide>
                <input
                  required
                  name="name"
                  autoComplete="name"
                  defaultValue={user.name}
                  maxLength={70}
                />
              </Field>
              <Field label="Adresse e-mail" wide>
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
                  {profileError}
                </p>
              )}
              <div className="wide">
                <button className="button primary">Enregistrer le profil</button>
              </div>
            </form>
          )}
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Photo et avatar</h2>
          </div>
          <AvatarEditor key={JSON.stringify(data.avatar)} name={user.name} avatar={data.avatar} />
        </section>
        {!user.demo && (
          <section className="panel compact-panel">
            <div className="panel-title">
              <h2>Changer le mot de passe</h2>
            </div>
            <form className="form-grid" onSubmit={passwordSubmit}>
              <Field label="Mot de passe actuel" wide>
                <input
                  required
                  name="current"
                  type="password"
                  autoComplete="current-password"
                  maxLength={128}
                />
              </Field>
              <Field label="Nouveau mot de passe">
                <input
                  required
                  name="next"
                  type="password"
                  autoComplete="new-password"
                  maxLength={128}
                />
              </Field>
              <Field label="Confirmation">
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
                  {passwordError}
                </p>
              )}
              <div className="wide">
                <button className="button primary" disabled={busy}>
                  Modifier le mot de passe
                </button>
              </div>
            </form>
          </section>
        )}
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Apparence et devise</h2>
          </div>
          <label className="setting-switch">
            <span>
              <strong>Mode sombre</strong>
              <small>Appliquer le thème sombre à Paynovix.</small>
            </span>
            <input
              className="theme-switch"
              type="checkbox"
              role="switch"
              checked={s.theme === 'dark'}
              onChange={(e) => settingsChange({ theme: e.target.checked ? 'dark' : 'light' })}
            />
          </label>
          <Field label="Devise d’affichage">
            <select
              value={s.currency}
              onChange={(e) => {
                const currency = e.target.value
                settingsChange({ currency })
                if (!rates[currency])
                  toast.info('Taux indisponible. Les montants restent affichés en MAD.')
              }}
            >
              <CurrencyOptions />
            </select>
          </Field>
          {!rates[s.currency] && (
            <p className="muted">
              Le taux {s.currency} est indisponible. Les montants sont affichés en MAD.
            </p>
          )}
          <label className="setting-switch">
            <span>
              <strong>Masquer les montants</strong>
              <small>
                Protège l’affichage des soldes et des graphiques. Les formulaires ouverts et les
                exports contiennent les montants réels.
              </small>
            </span>
            <input
              className="theme-switch"
              type="checkbox"
              role="switch"
              checked={Boolean(s.hideAmounts)}
              onChange={(e) => settingsChange({ hideAmounts: e.target.checked })}
            />
          </label>
          <Link className="text-link" to="/carte">
            Gérer mes cartes <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Tableau de bord</h2>
          </div>
          {Object.entries({
            card: 'Carte principale',
            recent: 'Transactions récentes',
            budgets: 'Budget mensuel',
            rates: 'Taux de change',
            categories: 'Dépenses par catégorie',
            summary: 'Résumé financier',
          }).map(([key, label]) => (
            <label className="setting-switch" key={key}>
              <span>
                <strong>{label}</strong>
              </span>
              <input
                className="theme-switch"
                type="checkbox"
                role="switch"
                checked={!(s.dashboardHidden ?? defaultDashboardHidden).includes(key)}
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
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Solde initial</h2>
          </div>
          <p className="muted">Solde de départ du compte, en MAD.</p>
          <div className="settings-actions">
            <strong className="opening-balance-value">
              {s.hideAmounts ? '••••••' : money(data.openingBalance / 100)}
            </strong>
            <button
              className="button secondary"
              type="button"
              onClick={() => setEditingOpening(true)}
            >
              <Pencil size={16} aria-hidden="true" /> Modifier le solde initial
            </button>
          </div>
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Taux de change</h2>
            <button
              className="icon-button"
              aria-label="Actualiser les taux"
              disabled={loading}
              onClick={refresh}
            >
              <RefreshCw size={18} />
            </button>
          </div>
          <RateList />
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Données personnelles et sauvegarde</h2>
          </div>
          <p className="muted">
            La sauvegarde contient votre profil public, vos transactions, vos catégories, vos
            budgets, vos cartes, votre avatar, votre solde initial et vos préférences.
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
              <Download size={17} /> Exporter en JSON
            </button>
            <label className="button secondary file-button">
              <Upload size={17} /> Importer une sauvegarde
              <input
                type="file"
                accept=".json,application/json"
                aria-label="Importer une sauvegarde JSON"
                onChange={importData}
              />
            </label>
            <button
              className="button secondary"
              onClick={() =>
                setPending({
                  title: 'Charger les données de démonstration ?',
                  text: 'Les transactions, catégories, budgets, cartes et éléments de planification seront remplacés par les données de démonstration.',
                  label: 'Charger',
                  next: {
                    ...demoData(user.id),
                    openingBalance: data.openingBalance,
                    settings: s,
                    avatar: data.avatar,
                    merchants: data.merchants,
                  },
                  message: 'Données de démonstration chargées.',
                })
              }
            >
              <FlaskConical size={17} /> Charger les données de démonstration
            </button>
          </div>
          <div className="settings-danger">
            <h3>Réinitialisation</h3>
            <button
              className="button secondary danger-text"
              onClick={() =>
                setPending({
                  title: 'Réinitialiser les données financières ?',
                  text: 'Cette opération effacera les transactions, les budgets, les catégories personnalisées et la planification de ce compte.',
                  label: 'Réinitialiser',
                  next: {
                    ...initialData(data.openingBalance),
                    settings: s,
                    avatar: data.avatar,
                    merchants: data.merchants,
                    cards: data.cards,
                    primaryCardId: data.primaryCardId,
                  },
                  message: 'Données financières réinitialisées.',
                })
              }
            >
              <Trash2 size={17} /> Réinitialiser les données financières
            </button>
          </div>
        </section>
      </div>
      {editingOpening && <OpeningBalanceDialog onClose={() => setEditingOpening(false)} />}
      {pending && (
        <Confirm
          title={pending.title}
          text={pending.text}
          label={pending.label}
          onClose={() => setPending(null)}
          onConfirm={() => {
            if (save(pending.next, pending.message)) setPending(null)
          }}
        />
      )}
    </>
  )
}
