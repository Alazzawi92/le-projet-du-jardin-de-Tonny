import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })
  const [loading, setLoading] = useState(Boolean(token))

  const login = useCallback(async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password })
    const nextToken = response.data?.data?.token
    const nextUser = response.data?.data?.user

    if (!nextToken) {
      throw new Error('Token manquant dans la réponse')
    }

    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser || null))
    setToken(nextToken)
    setUser(nextUser || null)

    return nextUser
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  const fetchMe = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setLoading(false)
      return
    }

    try {
      const response = await api.get('/api/auth/me')
      const me = response.data?.data || null
      setUser(me)
      localStorage.setItem('user', JSON.stringify(me))
    } catch {
      logout()
    } finally {
      setLoading(false)
    }
  }, [logout])

  useEffect(() => {
    fetchMe()
  }, [fetchMe])

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      login,
      logout,
      refreshUser: fetchMe,
    }),
    [token, user, loading, login, logout, fetchMe]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider')
  }

  return context
}
