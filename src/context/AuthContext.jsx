import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { currentUser, logout } from '../services/authService.js'

import { Auth } from '../hooks/useAuth.js'

export function AuthProvider({ children }) {
  const [initial] = useState(() => {
    try {
      return { user: currentUser(), error: '' }
    } catch (error) {
      return { user: null, error: error.message }
    }
  })
  const [user, setUser] = useState(initial.user)
  return (
    <Auth.Provider
      value={{
        user,
        setUser,
        registryError: initial.error,
        signOut: () => {
          try {
            logout()
            setUser(null)
          } catch (error) {
            toast.error(translate(error.message))
          }
        },
      }}
    >
      {children}
    </Auth.Provider>
  )
}
