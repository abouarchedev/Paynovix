import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink } from 'react-router-dom'
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { Brand } from '../common/Brand.jsx'
import { IconButton } from '../common/IconButton.jsx'
import { navigationGroups } from './navigation.js'
import { UserDropdown } from './UserDropdown.jsx'

function tooltipPosition(element) {
  const bounds = element.getBoundingClientRect()
  const top = bounds.top + bounds.height / 2
  const clip = element.closest('.sidebar-scroll')?.getBoundingClientRect()
  return { left: bounds.right + 12, top, visible: !clip || (top >= clip.top && top <= clip.bottom) }
}

export function Sidebar({
  sidebarRef,
  collapsed,
  mobile,
  collapse,
  closeMobile,
  user,
  signOut,
  demo,
}) {
  const [hint, setHint] = useState(null)

  function showHint(event, label) {
    if (!collapsed || !window.matchMedia('(min-width: 881px)').matches) return
    setHint({
      label,
      ...tooltipPosition(event.currentTarget),
      followsFocus: event.type === 'focus',
    })
  }
  function hideHint() {
    setHint(null)
  }
  function followScroll(event) {
    const focused = document.activeElement
    const navigation = event.currentTarget
    const position =
      navigation.contains(focused) && focused !== navigation ? tooltipPosition(focused) : null
    setHint((previous) =>
      previous?.followsFocus && position ? { ...previous, ...position } : null,
    )
  }
  function tooltipEvents(label) {
    return {
      onMouseEnter: (event) => showHint(event, label),
      onMouseLeave: hideHint,
      onFocus: (event) => showHint(event, label),
      onBlur: hideHint,
    }
  }
  function activate() {
    hideHint()
    closeMobile()
  }

  return (
    <aside
      id="paynovix-navigation"
      ref={sidebarRef}
      className={'sidebar' + (mobile ? ' mobile-open' : '')}
      aria-label="Navigation Paynovix"
    >
      <header className="side-brand">
        <Link to="/" aria-label="Paynovix, accueil" onClick={activate}>
          <Brand />
        </Link>
        <IconButton
          icon={collapsed ? PanelLeftOpen : PanelLeftClose}
          label={collapsed ? 'Développer le menu' : 'Réduire le menu'}
          className="collapse-button"
          aria-controls="sidebar-links"
          aria-expanded={!collapsed}
          {...tooltipEvents('Développer le menu')}
          onClick={() => {
            hideHint()
            collapse()
          }}
        />
        <IconButton
          icon={X}
          label="Fermer le menu"
          className="mobile-close"
          onClick={closeMobile}
        />
      </header>
      <nav
        className="sidebar-scroll"
        id="sidebar-links"
        aria-label="Navigation principale"
        tabIndex={0}
        onScroll={followScroll}
        onKeyDown={(event) => {
          if (event.key === 'Escape') hideHint()
        }}
      >
        {navigationGroups.map(({ label, items }) => (
          <div className="sidebar-group" key={label}>
            <div className="nav-group">{label}</div>
            {items.map(({ path, label, icon: Icon }) => (
              <NavLink
                className="side-link"
                key={path}
                to={path}
                end={path === '/'}
                aria-label={label}
                onClick={activate}
                {...tooltipEvents(label)}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                <span className="side-link-label">{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <footer className="sidebar-footer">
        {demo && !user.demo && (
          <span className="sidebar-demo">
            <i /> Données de démonstration
          </span>
        )}
        <UserDropdown
          user={user}
          signOut={signOut}
          placement="sidebar"
          onNavigate={activate}
          onOpen={hideHint}
          tooltipEvents={tooltipEvents('Menu du compte')}
        />
        <IconButton
          icon={LogOut}
          label="Déconnexion"
          className="side-signout"
          onClick={signOut}
          {...tooltipEvents('Déconnexion')}
        />
      </footer>
      {hint?.visible &&
        collapsed &&
        !mobile &&
        createPortal(
          <span
            className="sidebar-tooltip"
            style={{ left: hint.left, top: hint.top }}
            aria-hidden="true"
          >
            {hint.label}
          </span>,
          document.body,
        )}
    </aside>
  )
}
