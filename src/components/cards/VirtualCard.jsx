import { translate } from '../../i18n/language.js'
import { Eye, EyeOff, Nfc } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useFinance } from '../../hooks/useFinance.js'
import { primaryCard } from '../../data/cards.js'
import { Brand } from '../common/Brand.jsx'
import { NetworkLogo } from './NetworkLogo.jsx'

export function VirtualCard({ card, showBalance = false }) {
  const { user } = useAuth()
  const { data, balance, format, save } = useFinance()
  const selected = card ?? primaryCard(data)
  if (!selected)
    return <p className="muted">{translate('Ajoutez ou restaurez une carte dans Mes cartes.')}</p>
  const { id, theme, finish, color, hidden, digits, holder, network, support } = selected
  return (
    <div
      className={'virtual-card card-' + theme}
      data-finish={finish}
      style={color ? { '--custom-card': color } : undefined}
    >
      <div className="card-decoration" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="virtual-top">
        <Brand compact />
        <span className="virtual-cap">
          <span className="virtual-label">{translate(support)}</span>
          <Nfc size={17} aria-hidden="true" />
        </span>
      </div>
      <div className="virtual-body">
        <div className="virtual-info">
          {showBalance && (
            <div className="virtual-balance">
              <small>{translate('Solde global partagé')}</small>
              <div>
                <strong>{hidden ? '••••••••' : format(balance)}</strong>
                <button
                  type="button"
                  className="card-eye"
                  onClick={() =>
                    save((d) => ({
                      ...d,
                      cards: d.cards.map((item) =>
                        item.id === id ? { ...item, hidden: !item.hidden } : item,
                      ),
                    }))
                  }
                  aria-label={
                    hidden ? translate('Afficher le solde') : translate('Masquer le solde')
                  }
                >
                  {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          )}
          <div className="virtual-details">
            <span className="virtual-number">
              <span className="visually-hidden">
                {translate('Carte se terminant par')} {digits}
              </span>
              <span aria-hidden="true">•••• &nbsp; •••• &nbsp; •••• &nbsp; {digits || '0000'}</span>
            </span>
            <small>{holder || (user.demo ? translate(user.name) : user.name)}</small>
          </div>
        </div>
        <div className="card-hardware">
          <span className="chip" aria-hidden="true" />
          <NetworkLogo network={network} cardFace lightCard={theme === 'pearl' && !color} />
        </div>
      </div>
    </div>
  )
}
