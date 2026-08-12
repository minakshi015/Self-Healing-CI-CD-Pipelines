import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import Navbar from '../components/Navbar'

export default function ConnectGitHub({ user, onConnected }) {
  const [step, setStep] = useState(user?.github_connected ? 2 : 1)
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (user?.github_connected) fetchRepos()
  }, [])

  const fetchRepos = async () => {
    setLoading(true)
    try {
      const res = await authAPI.getRepos(user.email)
      setRepos(res.data.repos || [])
      setStep(2)
    } catch {
      setError('Failed to fetch repositories. Please try again.')
    }
    setLoading(false)
  }

  const proceed = () => {
    const updated = { ...user, github_connected: true, repos }
    onConnected(updated)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#eef2ff]">
      <Navbar user={user} />

      <div className="flex items-center justify-center min-h-[calc(100vh-73px)] px-6 py-12">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-10 w-full max-w-lg">

          {/* Progress steps */}
          <div className="flex items-center justify-center gap-2 mb-10">
            {['Sign in', 'Connect GitHub', 'Dashboard'].map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                    i === 0 ? 'bg-green-500 border-green-500 text-white' :
                    i === 1 ? 'bg-[#4f46e5] border-[#4f46e5] text-white' :
                    'border-gray-300 text-gray-400'
                  }`}>
                    {i === 0 ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs font-medium ${i === 1 ? 'text-gray-900' : 'text-gray-400'}`}>{s}</span>
                </div>
                {i < 2 && <div className={`w-8 h-px ${i === 0 ? 'bg-[#4f46e5]' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="#374151">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Connect your GitHub</h2>

              <button
                onClick={() => window.location.href = authAPI.githubAuthURL(user.email)}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white rounded-xl py-3.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2 mb-3"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                </svg>
                Authorize with GitHub
              </button>
              <button
                onClick={() => { onConnected({ ...user, github_connected: true, repos: [] }); navigate('/dashboard') }}
                className="w-full text-gray-400 hover:text-gray-600 text-xs py-2 transition-colors"
              >
                Skip for now (limited features)
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✓</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">GitHub Connected!</h2>
              <p className="text-gray-500 text-sm mb-6">
                Found <span className="font-semibold text-gray-800">{repos.length}</span> repositories
              </p>

              {loading ? (
                <div className="flex justify-center py-6">
                  <div className="w-6 h-6 border-2 border-[#4f46e5] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden mb-6 max-h-52 overflow-y-auto text-left">
                  {repos.slice(0, 15).map((r, i) => (
                    <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#4f46e5]" />
                        <span className="text-sm text-gray-800 font-medium">{r.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.language && <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded">{r.language}</span>}
                        {r.private && <span className="text-xs text-gray-500">🔒</span>}
                      </div>
                    </div>
                  ))}
                  {repos.length > 15 && (
                    <div className="text-center text-xs text-gray-400 py-3">+{repos.length - 15} more repositories</div>
                  )}
                </div>
              )}

              {error && <p className="text-red-500 text-xs bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</p>}

              <button
                onClick={proceed}
                className="w-full bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-xl py-3.5 text-sm font-semibold transition-colors"
              >
                Go to Dashboard →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}