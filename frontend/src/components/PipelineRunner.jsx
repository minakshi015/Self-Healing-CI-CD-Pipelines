import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { pipelineAPI } from '../services/api'

const FAILURE_TYPES = [
  { value: 'none', label: '✓ No failure (success)' },
  { value: 'dep_error', label: '⚠ Dependency error' },
  { value: 'test_error', label: '✗ Test failure' },
  { value: 'syntax_error', label: '✗ Syntax error' },
  { value: 'network_error', label: '⚠ Network error' },
  { value: 'auth_error', label: '✗ Auth error' },
]

export default function PipelineRunner({ onComplete, userRepos = [] }) {
  const [repo, setRepo] = useState(userRepos[0]?.name || 'my-org/my-app')
  const [branch, setBranch] = useState('main')
  const [failType, setFailType] = useState('none')
  const [running, setRunning] = useState(false)
  const [open, setOpen] = useState(false)
  const [apiError, setApiError] = useState('')

  const run = async () => {
    setRunning(true)
    setOpen(false)
    setApiError('')
    try {
      await pipelineAPI.run({ repo, branch, simulate_failure: failType })
      onComplete()
    } catch (e) {
      setApiError('Could not run pipeline. Check backend and try again.')
    }
    setRunning(false)
  }

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen(!open)}
        className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 border border-violet-500/30"
      >
        {running ? (
          <><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Running...</>
        ) : (
          <>▶ Run Pipeline</>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-12 bg-gray-900 border border-gray-700 rounded-2xl p-5 w-80 z-50 shadow-2xl"
            >
              <div className="text-sm font-semibold text-white mb-4">Configure pipeline</div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 block mb-1.5">Repository</label>
                  {userRepos.length > 0 ? (
                    <select
                      value={repo} onChange={e => setRepo(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500 transition-colors"
                    >
                      {userRepos.map(r => (
                        <option key={r.name} value={r.name}>{r.name} {r.private ? '🔒' : ''}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={repo} onChange={e => setRepo(e.target.value)}
                      placeholder="owner/repo"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500 transition-colors"
                    />
                  )}
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1.5">Branch</label>
                  <input
                    value={branch} onChange={e => setBranch(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1.5">Simulate failure</label>
                  <select
                    value={failType} onChange={e => setFailType(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500 transition-colors"
                  >
                    {FAILURE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={run} disabled={running}
                  className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-medium transition-colors"
                >
                  {running ? 'Running...' : 'Run pipeline'}
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {apiError && (
        <div className="mt-2 text-xs text-red-300 bg-red-950/40 border border-red-900/40 px-2.5 py-1.5 rounded-lg">
          {apiError}
        </div>
      )}
    </div>
  )
}