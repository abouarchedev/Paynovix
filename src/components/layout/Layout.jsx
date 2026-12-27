import { translate } from '../../i18n/language.js'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ToastContainer, toast } from 'react-toastify'
import { Menu, MoonStar, Search, Sun, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useFinance } from '../../hooks/useFinance.js'
import { read, write } from '../../services/storageService.js'
import { LanguageSelect } from '../common/LanguageSelect.jsx'
import { IconButton } from '../common/IconButton.jsx'
import { TransactionEditor } from '../transactions/TransactionEditor.jsx'
import { Sidebar } from './Sidebar.jsx'
import { UserDropdown } from './UserDropdown.jsx'
import { NotificationDropdown } from './NotificationDropdown.jsx'
import { SearchCommand } from './SearchCommand.jsx'
import { navigation } from './navigation.js'
import { LocalClock } from './LocalClock.jsx'

function ToastClose({ closeToast }) {
  return (
    <IconButton
      icon={X}
      label={translate('Fermer la notification')}
      size={16}
      className="toast-dismiss"
      onClick={(event) => {
        event.stopPropagation()
        closeToast()
      }}
    />
  )
}

export default function Layout() {
  const { user, signOut } = useAuth()
  const {
    data,
    settingsChange,
    notices,
    transaction,
    setTransaction,
    lastRemoval,
    undoRemoval,
    dismissRemoval,
  } = useFinance()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(() => read('paynovix.sidebar', false))
  const [mobile, setMobile] = useState(false)
  const [search, setSearch] = useState(false)
  const sidebar = useRef(null)
  const menuButton = useRef(null)
  const title = translate(
    navigation.find((item) => item.path === pathname)?.label || 'Page introuvable',
  )
  const theme = data.settings.theme

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    function shortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]') &&
        !mobile
      ) {
        event.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [mobile])

  useEffect(() => {
    if (!mobile) return
    sidebar.current?.querySelector('.mobile-close')?.focus()
    const desktop = window.matchMedia('(min-width: 881px)')
    function closeOnDesktop(event) {
      if (event.matches) setMobile(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [mobile])

  function closeMobile() {
    if (!mobile) return
    setMobile(false)
    requestAnimationFrame(() => menuButton.current?.focus())
  }
  function collapse() {
    setCollapsed(!collapsed)
    try {
      write('paynovix.sidebar', !collapsed)
    } catch (error) {
      toast.error(translate(error.message))
    }
  }
  function navigationKeys(event) {
    if (!mobile) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMobile()
      return
    }
    if (event.key !== 'Tab') return
    const items = [
      ...sidebar.current.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]'),
    ].filter((item) => item.getClientRects().length)
    const first = items[0]
    const last = items.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    }
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <div className={'app-shell' + (collapsed ? ' collapsed' : '')} onKeyDown={navigationKeys}>
      <a className="skip-link" href="#main" inert={mobile || undefined}>
        {translate('Aller au contenu')}
      </a>
      <div
        aria-hidden="true"
        className={'mobile-scrim' + (mobile ? ' is-visible' : '')}
        onClick={closeMobile}
      />
      <Sidebar
        sidebarRef={sidebar}
        collapsed={collapsed}
        mobile={mobile}
        collapse={collapse}
        closeMobile={closeMobile}
        user={user}
        signOut={signOut}
        demo={data.demo}
      />
      <div className="workspace" inert={mobile || undefined}>
        <header className="topbar">
          <div className="topbar-title">
            <IconButton
              icon={Menu}
              label={translate('Ouvrir le menu')}
              className="mobile-menu"
              ref={menuButton}
              aria-controls="paynovix-navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(true)}
            />
            <span>{title}</span>
          </div>
          <LocalClock />
          <div className="topbar-actions">
            <button
              type="button"
              className="global-search"
              aria-label={translate('Ouvrir la recherche')}
              aria-keyshortcuts="Control+K Meta+K"
              aria-haspopup="dialog"
              onClick={() => setSearch(true)}
            >
              <Search size={17} strokeWidth={1.75} aria-hidden="true" />
              <span>{translate('Rechercher…')}</span>
              <kbd className="search-key" aria-hidden="true">
                Ctrl K
              </kbd>
            </button>
            <LanguageSelect compact />
            <IconButton
              icon={theme === 'light' ? MoonStar : Sun}
              className="theme-button"
              label={
                theme === 'light'
                  ? translate('Activer le mode sombre')
                  : translate('Activer le mode clair')
              }
              onClick={() => settingsChange({ theme: theme === 'light' ? 'dark' : 'light' })}
            />
            <NotificationDropdown notices={notices} />
            <UserDropdown user={user} signOut={signOut} />
          </div>
        </header>
        <main className="main-content" id="main" tabIndex={-1}>
          {lastRemoval && (
            <div className="undo-toast panel">
              <span role="status">{translate('Suppression effectuée.')}</span>
              <div className="settings-actions">
                <button type="button" className="button secondary" onClick={undoRemoval}>
                  {translate('Annuler la suppression')}
                </button>
                <IconButton
                  icon={X}
                  label={translate('Fermer l’annulation')}
                  onClick={dismissRemoval}
                />
              </div>
            </div>
          )}
          <Suspense
            fallback={
              <p className="muted" role="status">
                {translate('Chargement de la page…')}
              </p>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
      {search && (
        <SearchCommand
          transactions={data.transactions}
          cards={data.cards}
          onClose={() => setSearch(false)}
        />
      )}
      {transaction && (
        <TransactionEditor
          item={transaction.id ? transaction : null}
          onClose={() => setTransaction(null)}
        />
      )}
      <ToastContainer
        theme={theme}
        rtl={document.documentElement.dir === 'rtl'}
        position="bottom-right"
        autoClose={3000}
        pauseOnFocusLoss={false}
        pauseOnHover={false}
        hideProgressBar
        limit={3}
        closeButton={ToastClose}
        ariaLabel="Notifications Paynovix"
      />
    </div>
  )
}
