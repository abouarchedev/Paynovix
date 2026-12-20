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
  return (
    <Dropdown
      onOpen={onOpen}
      className={sidebar ? 'sidebar-account' : ''}
      panelClass="profile-menu"
      trigger={(props) => (
        <button
          type="button"
          className={sidebar ? 'side-profile' : 'profile-button'}
          aria-label={sidebar ? 'Menu du compte' : 'Menu du profil'}
          {...tooltipEvents}
          {...props}
        >
          <UserAvatar name={user.name} avatar={data.avatar} />
          <span className="profile-label">
            <strong>{user.name}</strong>
            {sidebar && <small>{user.demo ? 'Compte démo' : 'Compte personnel'}</small>}
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="account-menu-heading">
            <UserAvatar name={user.name} avatar={data.avatar} />
            <span>
              {user.name}
              <small>{user.demo ? 'Compte de démonstration' : 'Compte personnel'}</small>
            </span>
          </div>
          <Link
            to="/parametres#profil"
            onClick={() => {
              close()
              onNavigate?.()
            }}
          >
            <Settings2 size={16} aria-hidden="true" /> Mon profil
          </Link>
          <button type="button" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> Se déconnecter
          </button>
        </>
      )}
    </Dropdown>
  )
}
