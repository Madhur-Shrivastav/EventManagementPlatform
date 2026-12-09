import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('access_token'))
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('user') || 'null') } catch { return null } })
  const [ready, setReady] = useState(true)
  useEffect(() => { if (!token) { setUser(null); localStorage.removeItem('user') } }, [token])
  const login = async credentials => {
    const { data } = await api.post('/auth/login', credentials)
    const jwt = data.access_token || data.token || data.accessToken
    if (!jwt) throw new Error('Login response did not contain an access token.')
    const profile = data.user || data
    localStorage.setItem('access_token', jwt); localStorage.setItem('user', JSON.stringify(profile))
    setToken(jwt); setUser(profile); return profile
  }
  const signup = async payload => {
    const { data } = await api.post('/auth/signup', payload)
    return data
  }
  const logout = () => { localStorage.removeItem('access_token'); localStorage.removeItem('user'); setToken(null); setUser(null) }
  const value = useMemo(() => ({ token, user, ready, login, signup, logout, isAuthenticated: Boolean(token) }), [token, user, ready])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
