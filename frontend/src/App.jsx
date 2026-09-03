import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import axios from 'axios'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Dashboard from './pages/Dashboard'
import { authAPI, API_BASE } from './services/api'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const persistUser = (nextUser) => {
    localStorage.setItem('autoheal_user', JSON.stringify(nextUser))
    setUser(nextUser)
  }

  const resetSession = () => {
    localStorage.removeItem('autoheal_token')
    localStorage.removeItem('autoheal_user')
    setUser(null)
  }

  const loadUserFromToken = async (token) => {
    try {
      localStorage.setItem('autoheal_token', token)
      const profile = await authAPI.getProfile()
      const repos = await authAPI.getRepos()
      persistUser({
        token,
        username: profile.data.username,
        avatar: profile.data.avatar,
        email: profile.data.email,
        github_connected: profile.data.github_connected,
        repos: repos.data.repos,
      })
    } catch {
      resetSession()
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    if (token) {
      loadUserFromToken(token)
      window.history.replaceState({}, '', '/dashboard')
      setLoading(false)
      return
    }

    const tokenFromStorage = localStorage.getItem('autoheal_token')
    const storedUser = localStorage.getItem('autoheal_user')
    if (tokenFromStorage && storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        resetSession()
      }
    } else if (tokenFromStorage) {
      loadUserFromToken(tokenFromStorage)
    }
    setLoading(false)
  }, [])

  const updateUser = (nextUser) => {
    persistUser(nextUser)
  }

  const logout = async () => {
    const token = localStorage.getItem('autoheal_token')
    
    // Call backend logout endpoint to invalidate session
    if (token) {
      try {
        const api = axios.create({ baseURL: API_BASE })
        await api.post('/auth/logout', {}, {
          headers: { Authorization: `Bearer ${token}` }
        })
      } catch (error) {
        console.warn('Backend logout failed (may already be logged out)', error)
      }
    }
    
    // Clear all frontend state
    resetSession()
  }

  if (loading) return (
    <div className="min-h-screen bg-[#eef2ff] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-[#4f46e5] border-t-transparent animate-spin" />
        <span className="text-[#4f46e5] text-sm font-medium">Loading AutoHeal...</span>
      </div>
    </div>
  )

  return (
    <Routes>
      <Route path="/" element={<Home user={user} />} />
      <Route path="/about" element={<About user={user} />} />
      <Route path="/contact" element={<Contact user={user} />} />
      <Route
        path="/dashboard"
        element={
          user && user.github_connected
            ? <Dashboard user={user} onLogout={logout} onUpdateUser={updateUser} />
            : <Navigate to="/" replace />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}