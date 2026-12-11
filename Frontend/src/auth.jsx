import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, ApiError } from './api'

const AuthContext = createContext(null)
const STORAGE_KEY = 'postapp.auth'

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStored)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    try {
      if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage full or blocked: the session simply won't survive reloads.
    }
  }, [auth])

  const value = useMemo(
    () => ({
      user: auth?.user || null,
      token: auth?.token || null,
      notice,
      setNotice,

      async login(username, password) {
        const data = await api('/userapi/login', {
          method: 'POST',
          body: { username, password }
        })
        setAuth({ user: data.data, token: data.token })
        setNotice(null)
      },

      async register(username, password) {
        await api('/userapi/register', {
          method: 'POST',
          body: { username, password }
        })
      },

      logout(message) {
        setAuth(null)
        setNotice(message || null)
      },

      // Authenticated request. An expired/invalid token logs the user out
      // with an explanation instead of failing silently.
      async authed(path, opts = {}) {
        try {
          return await api(path, { ...opts, token: auth?.token })
        } catch (err) {
          if (
            err instanceof ApiError &&
            (err.status === 401 || /expired|token|unauthor/i.test(err.message))
          ) {
            setAuth(null)
            setNotice('Your session expired. Please sign in again.')
          }
          throw err
        }
      }
    }),
    [auth, notice]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
