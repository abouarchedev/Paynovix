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
  if (!selected) return <p className="muted">Ajoutez ou restaurez une carte dans Mes cartes.</p>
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
          <span className="virtual-label">{support}</span>
          <Nfc size={17} aria-hidden="true" />
        </span>
      </div>
      <div className="virtual-middle">
        <span className="chip" aria-hidden="true" />
        {showBalance && (
          <div className="virtual-balance">
            <small>Solde global partagé</small>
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
                aria-label={hidden ? 'Afficher le solde' : 'Masquer le solde'}
              >
                {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="virtual-bottom">
        <div>
          <span className="virtual-number">
            <span className="visually-hidden">Carte se terminant par {digits}</span>
            <span aria-hidden="true">•••• &nbsp; •••• &nbsp; •••• &nbsp; {digits || '0000'}</span>
          </span>
          <small>{holder || user.name}</small>
        </div>
        <div className="card-network"><NetworkLogo network={network} /></div>
      </div>
    </div>
  )
}
