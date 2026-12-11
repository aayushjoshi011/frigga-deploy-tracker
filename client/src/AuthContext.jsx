import { createContext, useContext, useEffect, useState } from 'react'
import { api, clearToken, getToken, setToken } from './api'

const AuthContext = createContext(null)

// INTERVIEW: "What is Context for?" -> shares user/login/logout with every component without passing props down.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  // On first load, if a token is saved, ask the server who we are.
  useEffect(() => {
    if (!getToken()) return
    api('/auth/me')
      .then((data) => setUser(data.user || data))
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  async function authenticate(path, body) {
    const data = await api(path, { method: 'POST', body })
    setToken(data.token)
    setUser(data.user)
  }

  const value = {
    user,
    loading,
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: (name, email, password) => authenticate('/auth/register', { name, email, password }),
    logout: () => {
      clearToken()
      setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
