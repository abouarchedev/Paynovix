import { ProfilePanel } from '../components/settings/ProfilePanel.jsx'
import { PasswordPanel } from '../components/settings/PasswordPanel.jsx'
import { AppearancePanel } from '../components/settings/AppearancePanel.jsx'
import { DashboardPreferencesPanel } from '../components/settings/DashboardPreferencesPanel.jsx'
import { BackupPanel } from '../components/settings/BackupPanel.jsx'
import { translate } from '../i18n/language.js'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Pencil, RefreshCw } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'

import { useFinance } from '../hooks/useFinance.js'
import { useExchangeRates } from '../hooks/useExchangeRates.js'
import { PageTitle } from '../components/common/PageTitle.jsx'

import { RateList } from '../components/dashboard/RateList.jsx'

import { money } from '../utils/amounts.js'
import { OpeningBalanceDialog } from '../components/dashboard/OpeningBalanceDialog.jsx'
import { AvatarEditor } from '../components/common/AvatarEditor.jsx'
import { Confirm } from '../components/common/Modal.jsx'

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const { data, save, settingsChange } = useFinance()
  const { rates, refresh, loading } = useExchangeRates()
  const [editingOpening, setEditingOpening] = useState(false)
  const [pending, setPending] = useState(null)
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#profil') document.getElementById('profil')?.scrollIntoView({ block: 'start' })
  }, [hash])
  const settings = data.settings
  return (
    <>
      <PageTitle
        title={translate('Paramètres')}
        text={translate('Gérez votre profil, vos préférences et vos données.')}
        actions={
          <button className="button secondary" onClick={signOut}>
            {translate('Se déconnecter')}
          </button>
        }
      />
      <div className="settings-grid settings-sections">
        <ProfilePanel />
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>{translate('Photo et avatar')}</h2>
          </div>
          <AvatarEditor key={JSON.stringify(data.avatar)} name={user.name} avatar={data.avatar} />
        </section>
        {!user.demo && <PasswordPanel />}
        <AppearancePanel settings={settings} settingsChange={settingsChange} rates={rates} />
        <DashboardPreferencesPanel settings={settings} save={save} />
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>{translate('Solde initial')}</h2>
          </div>
          <p className="muted">{translate('Solde de départ du compte, en MAD.')}</p>
          <div className="settings-actions">
            <strong className="opening-balance-value">
              {settings.hideAmounts ? '••••••' : money(data.openingBalance / 100)}
            </strong>
            <button
              className="button secondary"
              type="button"
              onClick={() => setEditingOpening(true)}
            >
              <Pencil size={16} aria-hidden="true" /> {translate('Modifier le solde initial')}
            </button>
          </div>
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>{translate('Taux de change')}</h2>
            <button
              className="icon-button"
              aria-label={translate('Actualiser les taux')}
              disabled={loading}
              onClick={refresh}
            >
              <RefreshCw size={18} />
            </button>
          </div>
          <RateList />
        </section>
        <BackupPanel user={user} data={data} setPending={setPending} settings={settings} />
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
