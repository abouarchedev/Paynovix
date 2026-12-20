import { useState, useEffect, useRef, createContext, useCallback } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { baseRates, cachedRates, getRates } from '../services/currencyService.js'

export const CurrencyContext = createContext(null)

export function CurrencyProvider({ children }) {
  const { user } = useAuth()
  const [snapshot, setSnapshot] = useState(cachedRates)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const next = await getRates()
      setSnapshot(next)
      if (next.cacheError)
        setError('Les taux sont disponibles, mais le cache local est inaccessible.')
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])
  const started = useRef(false)
  useEffect(() => {
    if (user && !started.current) {
      started.current = true
      const cached = cachedRates()
      if (!cached || cached.expires <= Date.now()) void refresh()
    }
  }, [user, refresh])
  return (
    <CurrencyContext.Provider
      value={{
        snapshot,
        rates: snapshot?.rates ?? baseRates,
        loading,
        error,
        refresh,
        stale: Boolean(snapshot && (snapshot.expires <= Date.now() || error)),
      }}
    >
      {children}
    </CurrencyContext.Provider>
  )
}
