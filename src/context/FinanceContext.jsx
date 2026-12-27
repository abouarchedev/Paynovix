import { translate, translateNotice } from '../i18n/language.js'
import { useState, useEffect, useRef } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../hooks/useAuth.js'
import { Finance } from '../hooks/useFinance.js'
import { useExchangeRates } from '../hooks/useExchangeRates.js'
import { financeKey, write } from '../services/storageService.js'
import { openFinance, restoreFinance } from '../services/financeStorage.js'
import { validateBackup } from '../utils/validators.js'
import { accountBalance } from '../utils/calculations.js'
import { addTransactionNotices } from '../utils/financeNotices.js'
import { money } from '../utils/amounts.js'
import { useTheme } from '../hooks/useTheme.js'
import { FinanceRecovery } from '../components/layout/FinanceRecovery.jsx'

export function FinanceProvider({ children }) {
  const { user, signOut } = useAuth()
  const { rates } = useExchangeRates()
  const key = financeKey(user.id)
  const [state, setState] = useState(() => openFinance(user))
  const [transaction, setTransaction] = useState(null)
  const [lastRemoval, setLastRemoval] = useState(null)
  const current = useRef(state)
  const { data } = state
  const settings = data?.settings
  const currency = rates[settings?.currency] ? settings.currency : 'MAD'
  const format = (amount) =>
    settings?.hideAmounts ? '••••••' : money((amount / 100) * rates[currency], currency)
  useTheme(settings?.theme || 'light')

  function publish(next) {
    current.current = next
    setState(next)
  }

  useEffect(() => {
    function sync(event) {
      if (event.storageArea === localStorage && (event.key === key || event.key === null)) {
        setLastRemoval(null)
        publish(openFinance(user))
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key, user])

  function save(change, message) {
    try {
      const stored = localStorage.getItem(key)
      const latest = stored === current.current.raw ? current.current : openFinance(user)
      if (!latest.data) {
        publish(latest)
        return false
      }
      if (latest !== current.current && typeof change !== 'function')
        throw new Error(
          translate(
            'Les données ont changé dans un autre onglet. Rechargez la page avant de continuer.',
          ),
        )
      const previous = latest.data
      const updated = typeof change === 'function' ? change(previous) : change
      const { data: withNotices, warnings } = addTransactionNotices(previous, updated, message)
      const next = validateBackup({ version: 1, data: withNotices }, user.id)
      write(key, next)
      if (typeof change !== 'function') setLastRemoval(null)
      publish({ data: next, raw: JSON.stringify(next), error: '' })
      if (message) toast.success(translate(message))
      warnings.forEach((warning) => toast.warning(translateNotice(warning)))
      return true
    } catch (error) {
      toast.error(translate(error.message))
      return false
    }
  }
  function removeWithUndo(
    collection,
    id,
    message,
    remove = (current) => ({
      ...current,
      [collection]: current[collection].filter((item) => item.id !== id),
    }),
  ) {
    let removed
    const success = save((current) => {
      removed = current[collection].find((item) => item.id === id)
      if (!removed) throw new Error(translate('Cet élément n’existe plus.'))
      return remove(current)
    }, message)
    if (!success) return false
    setLastRemoval({ collection, removed })
    return true
  }

  function undoRemoval() {
    if (!lastRemoval) return
    const { collection, removed } = lastRemoval
    const restored = save((current) => {
      if (current[collection].some((item) => item.id === removed.id))
        throw new Error(translate('Cet élément est déjà présent.'))
      const next = { ...current, [collection]: [removed, ...current[collection]] }
      if (collection === 'cards' && !next.primaryCardId && !removed.archived)
        next.primaryCardId = removed.id
      return next
    }, 'Suppression annulée.')
    if (restored) setLastRemoval(null)
  }
  if (!data)
    return (
      <FinanceRecovery
        state={state}
        onSignOut={signOut}
        onRestore={(file) => {
          const next = restoreFinance(user, file, current.current.raw)
          setLastRemoval(null)
          publish({ data: next, raw: JSON.stringify(next), error: '' })
        }}
      />
    )
  const settingsChange = (part) => save((d) => ({ ...d, settings: { ...d.settings, ...part } }))
  return (
    <Finance.Provider
      value={{
        data,
        balance: accountBalance(data),
        save,
        removeWithUndo,
        lastRemoval,
        undoRemoval,
        dismissRemoval: () => setLastRemoval(null),
        settingsChange,
        format,
        currency,
        notices: data.notices ?? [],
        transaction,
        setTransaction,
      }}
    >
      {children}
    </Finance.Provider>
  )
}
