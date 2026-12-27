import { translate } from '../../i18n/language.js'
import { ChevronDown, LogOut, Settings2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Dropdown } from '../common/Dropdown.jsx'
import { useFinance } from '../../hooks/useFinance.js'
import { UserAvatar } from '../common/UserAvatar.jsx'

export function UserDropdown({
  user,
  signOut,
  placement = 'topbar',
  onNavigate,
  tooltipEvents,
  onOpen,
}) {
  const { data } = useFinance()
  const sidebar = placement === 'sidebar'
  const name = user.demo ? translate(user.name) : user.name
  return (
    <Dropdown
      onOpen={onOpen}
      className={sidebar ? 'sidebar-account' : ''}
      panelClass="profile-menu"
      trigger={(props) => (
        <button
          type="button"
          className={sidebar ? 'side-profile' : 'profile-button'}
          aria-label={sidebar ? translate('Menu du compte') : translate('Menu du profil')}
          {...tooltipEvents}
          {...props}
        >
          <UserAvatar name={name} avatar={data.avatar} />
          <span className="profile-label">
            <strong>{name}</strong>
            {sidebar && (
              <small>{user.demo ? translate('Compte démo') : translate('Compte personnel')}</small>
            )}
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="account-menu-heading">
            <UserAvatar name={name} avatar={data.avatar} />
            <span>
              {name}
              <small>
                {user.demo ? translate('Compte de démonstration') : translate('Compte personnel')}
              </small>
            </span>
          </div>
          <Link
            to="/parametres#profil"
            onClick={() => {
              close()
              onNavigate?.()
            }}
          >
            <Settings2 size={16} aria-hidden="true" /> {translate('Mon profil')}
          </Link>
          <button type="button" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> {translate('Se déconnecter')}
          </button>
        </>
      )}
    </Dropdown>
  )
}
