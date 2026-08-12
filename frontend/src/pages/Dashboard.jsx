import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { pipelineAPI, aiAPI } from '../services/api'
import LogsViewer from '../components/LogsViewer'

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

const SidebarIcon = ({ children, active, onClick, label }) => (
  <button
    onClick={onClick}
    title={label}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      active
        ? 'bg-[#4f46e5] text-white shadow-sm'
        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
    }`}
  >
    {children}
    <span className="truncate">{label}</span>
  </button>
)

export default function Dashboard({ user, onLogout, onUpdateUser }) {
  const [tab, setTab] = useState('overview')
  const [pipelines, setPipelines] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [analyses, setAnalyses] = useState([])
  const [selected, setSelected] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: 'Hi! I\'m your DevOps AI assistant. Ask me anything about your pipelines.' }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [failureChartMode, setFailureChartMode] = useState('pie')
  const [trendRange, setTrendRange] = useState(7)
  const [runOpen, setRunOpen] = useState(false)
  const [runRepo, setRunRepo] = useState(user.repos?.[0]?.name || '')
  const [runBranch, setRunBranch] = useState('main')
  const [runFailType, setRunFailType] = useState('none')
  const [running, setRunning] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [logsViewerData, setLogsViewerData] = useState(null)
  const navigate = useNavigate()

  const getName = () => user.username || user.email?.split('@')[0] || 'User'
  const getInitial = () => getName()[0].toUpperCase()

  const fetchAll = useCallback(async () => {
    try {
      const [p, an, ana] = await Promise.all([
        pipelineAPI.getAll(),
        aiAPI.getAnalytics(),
        aiAPI.getAnalyses(),
      ])
      setPipelines(p.data)
      setAnalytics(an.data)
      setAnalyses(ana.data)
    } catch {}
  }, [])

  useEffect(() => {
    fetchAll()
    const t = setInterval(fetchAll, 15000)
    return () => clearInterval(t)
  }, [fetchAll])

  const runPipeline = async () => {
    setRunning(true)
    setRunOpen(false)
    try {
      await pipelineAPI.run({ repo: runRepo, branch: runBranch, simulate_failure: runFailType })
      await fetchAll()
    } catch {}
    setRunning(false)
  }

  const analyzeFailure = async (p) => {
    setSelected(p)
    setAnalysis(null)
    setAnalyzing(true)
    setTab('ai-analysis')
    try {
      const res = await aiAPI.analyzeLogs({ logs: p.logs || 'No logs', repo: p.repo, pipeline_id: p.pipeline_id })
      setAnalysis(res.data)
    } catch {
      setAnalysis({ error_type: 'Error', explanation: 'Could not reach AI', fix: 'Check backend', confidence: 0, severity: 'low', category: 'unknown' })
    }
    setAnalyzing(false)
  }

  const applyFix = async () => {
    if (!selected || !analysis) return
    try {
      await aiAPI.applyFix({ pipeline_id: selected.pipeline_id, fix: analysis.fix })
      setAnalysis(p => ({ ...p, fix_applied: true }))
      fetchAll()
    } catch {}
  }

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return
    const q = chatInput.trim()
    setChatInput('')
    setChatMessages(p => [...p, { role: 'user', text: q }])
    setChatLoading(true)
    try {
      const res = await aiAPI.chat({ question: q, pipeline_id: selected?.pipeline_id || '' })
      setChatMessages(p => [...p, { role: 'ai', text: res.data.answer }])
    } catch {
      setChatMessages(p => [...p, { role: 'ai', text: 'Sorry, AI service unavailable.' }])
    }
    setChatLoading(false)
  }

  const totalRepos = user.repos?.length || new Set(pipelines.map(p => p.repo)).size
  const failCount = pipelines.filter(p => p.status === 'failure').length
  const successCount = pipelines.filter(p => p.status === 'success').length
  const healedCount = pipelines.filter(p => p.healed).length

  const statusData = [
    { name: 'Success', value: successCount, color: '#10b981' },
    { name: 'Failed', value: failCount, color: '#ef4444' },
    { name: 'Healed', value: healedCount, color: '#4f46e5' },
  ]

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const key = date.toISOString().slice(0, 10)
    return {
      label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      key,
    }
  })

  const pipelineHistory = last7Days.map((day) => ({
    date: day.label,
    success: pipelines.filter((p) => new Date(p.timestamp).toISOString().slice(0, 10) === day.key && p.status === 'success').length,
    failure: pipelines.filter((p) => new Date(p.timestamp).toISOString().slice(0, 10) === day.key && p.status === 'failure').length,
  }))

  const navItems = [
    {
      id: 'overview', label: 'Dashboard',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/></svg>
    },
    {
      id: 'pipelines', label: 'Pipelines',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z"/></svg>
    },
    {
      id: 'repositories', label: 'Repositories',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"/></svg>
    },
    {
      id: 'ai-analysis', label: 'AI Analysis',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/></svg>
    },
    {
      id: 'analytics', label: 'AI Insights',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>
    },
    {
      id: 'settings', label: 'Settings',
      icon: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25a3.75 3.75 0 100 7.5 3.75 3.75 0 000-7.5z"/><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0 .495-.03.98-.086 1.456l2.004 1.566a.75.75 0 01.178.948l-1.897 3.286a.75.75 0 01-.915.347l-2.362-.944a8.964 8.964 0 01-1.26.73l-.36 2.505a.75.75 0 01-.742.63h-3.794a.75.75 0 01-.742-.63l-.36-2.505a8.964 8.964 0 01-1.26-.73l-2.362.944a.75.75 0 01-.915-.347L2.404 16.97a.75.75 0 01.178-.948l2.004-1.566A8.95 8.95 0 014.5 12c0-.495.03-.98.086-1.456L2.582 9.0a.75.75 0 01-.178-.948l1.897-3.286a.75.75 0 01.915-.347l2.362.944c.385-.31.79-.6 1.26-.73l.36-2.505A.75.75 0 019.258 2.25h3.794a.75.75 0 01.742.63l.36 2.505c.47.13.875.42 1.26.73l2.362-.944a.75.75 0 01.915.347l1.897 3.286a.75.75 0 01-.178.948l-2.004 1.566c.056.476.086.961.086 1.456z"/></svg>
    },
  ]

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-500 text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
              F
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-indigo-600">FIXOPS</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:border-slate-300 hover:bg-slate-100" aria-label="Notifications">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0"/></svg>
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:border-slate-300 hover:bg-slate-100" aria-label="Help">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M9.1 9a3 3 0 1 1 5.8 1c-.7 1.2-2 1.8-2.9 2.7-.6.6-.9 1.1-.9 2.3M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>
            </button>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-500 text-sm font-semibold text-white shadow-md shadow-indigo-500/20">
                {getInitial()}
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-slate-800">{getName()}</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Platform</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="flex w-72 flex-shrink-0 flex-col border-r border-slate-200/80 bg-slate-50/80 p-4">
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-500 text-sm font-bold text-white shadow-lg shadow-indigo-500/20">F</div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-indigo-600">FIXOPS</div>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map(item => (
              <SidebarIcon
                key={item.id}
                active={tab === item.id}
                onClick={() => setTab(item.id)}
                label={item.label}
              >
                {item.icon}
              </SidebarIcon>
            ))}
          </nav>

          {user.repos && user.repos.length > 0 && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between px-2">
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">Repositories</div>
                <span className="text-[10px] font-semibold text-indigo-600">{user.repos.length}</span>
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {user.repos.slice(0, 10).map((r, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-xl px-2 py-2 transition hover:bg-slate-50">
                    <div className="h-2 w-2 rounded-full bg-indigo-500" />
                    <span className="truncate text-xs font-medium text-slate-600">{r.name.split('/')[1] || r.name}</span>
                  </div>
                ))}
                {user.repos.length > 10 && (
                  <div className="px-2 pt-1 text-[10px] font-medium text-slate-400">+{user.repos.length - 10} more</div>
                )}
              </div>
            </div>
          )}

          <div className="mt-auto rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.15)]" />
              <span className="text-xs font-medium text-emerald-700">System healthy</span>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-slate-100 p-6">

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div>
              {/* GitHub account badge */}
              <div className="mb-6 bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <div className="w-14 h-14 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center border border-gray-200">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username || getName()} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-semibold text-slate-700">{getInitial()}</span>
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">@{user.username || getName()}</div>
                  <div className="text-xs text-gray-500">GitHub account connected</div>
                </div>
              </div>

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">Overview</p>
                  <h1 className="mt-2 text-2xl font-bold text-slate-900">Delivery health</h1>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-right shadow-sm">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Last updated</div>
                  <div className="text-sm font-semibold text-slate-700">just now</div>
                </div>
              </div>

              <div className="mb-6 grid gap-4 xl:grid-cols-4">
                {[
                  { label: 'Total Repositories', value: totalRepos, icon: '📦', badge: 'bg-indigo-50 text-indigo-700', accent: 'text-indigo-600', bg: 'bg-indigo-500/10' },
                  { label: 'Successful Runs', value: successCount, icon: '✓', badge: 'bg-emerald-50 text-emerald-700', accent: 'text-emerald-600', bg: 'bg-emerald-500/10' },
                  { label: 'Failed Runs', value: failCount, icon: '×', badge: 'bg-red-50 text-red-700', accent: 'text-red-600', bg: 'bg-red-500/10' },
                  { label: 'Auto-Healed', value: healedCount, icon: '⚡', badge: 'bg-violet-50 text-violet-700', accent: 'text-violet-600', bg: 'bg-violet-500/10' },
                ].map((s) => (
                  <div key={s.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="mb-4 flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${s.badge}`}>{s.icon}</div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Live</span>
                    </div>
                    <div className={`text-3xl font-bold ${s.accent}`}>{s.value}</div>
                    <div className="mt-1 text-sm font-medium text-slate-500">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Pipeline trend</h3>
                    <p className="text-sm text-slate-500">Success and failure rates over the last 7 days</p>
                  </div>
                  <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {pipelineHistory.reduce((sum, item) => sum + item.success + item.failure, 0)} runs
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={pipelineHistory} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', boxShadow: '0 8px 30px rgba(15, 23, 42, 0.08)' }} />
                      <Legend verticalAlign="top" align="right" height={36} />
                      <Line type="monotone" dataKey="success" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="failure" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Current changes */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Current changes</h3>
                    <p className="text-sm text-gray-500">Latest pipeline updates in your GitHub repos</p>
                  </div>
                  <button onClick={() => setTab('pipelines')} className="text-xs text-[#4f46e5] hover:underline font-medium">View all pipelines →</button>
                </div>
                {pipelines.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">No recent changes yet. Run a pipeline to start tracking changes.</div>
                ) : (
                  <div className="space-y-3">
                    {pipelines.slice(0, 4).map((p, i) => (
                      <div key={i} className="flex items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-gray-50 px-4 py-4">
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{p.repo}</div>
                          <div className="text-xs text-gray-500">{p.branch} · {new Date(p.timestamp).toLocaleString()}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                            p.status === 'success' ? 'bg-green-100 text-green-700' :
                            p.status === 'failure' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>{p.status}</span>
                          {p.healed && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">healed</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PIPELINES TAB */}
          {tab === 'pipelines' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Pipelines</h1>
                  <p className="text-gray-500 text-sm mt-1">Monitor and manage your CI/CD pipeline runs</p>
                </div>
                <div className="relative">
                  <button
                    onClick={() => setRunOpen(!runOpen)}
                    disabled={running}
                    className="flex items-center gap-2 bg-[#4f46e5] hover:bg-[#4338ca] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                  >
                    {running ? (
                      <><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Running...</>
                    ) : (
                      <>▶ Run Pipeline</>
                    )}
                  </button>
                  {runOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setRunOpen(false)} />
                      <div className="absolute right-0 top-12 bg-white border border-gray-200 rounded-2xl p-5 w-80 z-50 shadow-xl">
                        <div className="text-sm font-semibold text-gray-900 mb-4">Configure pipeline run</div>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-600 block mb-1.5">Repository</label>
                            {user.repos?.length > 0 ? (
                              <select value={runRepo} onChange={e => setRunRepo(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5] transition-colors bg-white">
                                {user.repos.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                              </select>
                            ) : (
                              <input value={runRepo} onChange={e => setRunRepo(e.target.value)}
                                placeholder="owner/repo"
                                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5] transition-colors" />
                            )}
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-600 block mb-1.5">Branch</label>
                            <input value={runBranch} onChange={e => setRunBranch(e.target.value)}
                              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5] transition-colors" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-600 block mb-1.5">Simulate failure</label>
                            <select value={runFailType} onChange={e => setRunFailType(e.target.value)}
                              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5] transition-colors bg-white">
                              <option value="none">No failure (success)</option>
                              <option value="dep_error">Dependency error</option>
                              <option value="test_error">Test failure</option>
                              <option value="syntax_error">Syntax error</option>
                              <option value="network_error">Network error</option>
                              <option value="auth_error">Auth error</option>
                            </select>
                          </div>
                          <button onClick={runPipeline}
                            className="w-full bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-xl py-2.5 text-sm font-semibold transition-colors">
                            Run pipeline
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {pipelines.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                  <div className="mb-3 text-4xl">▶</div>
                  <p className="text-sm text-slate-500">No pipeline runs yet. Click “Run Pipeline” to start.</p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div className="grid grid-cols-5 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    <span className="col-span-2">Repository</span>
                    <span>Branch</span>
                    <span>Status</span>
                    <span className="text-right">Actions</span>
                  </div>
                  {pipelines.map((p, i) => (
                    <div key={i} className={`grid grid-cols-5 gap-4 items-center border-b border-slate-100 px-5 py-4 last:border-0 hover:bg-slate-50 ${p.status === 'failure' ? 'bg-red-50/30' : ''}`}>
                      <div className="col-span-2">
                        <div className="flex items-center gap-3">
                          <div className={`h-2.5 w-2.5 rounded-full ${p.status === 'success' ? 'bg-emerald-500' : p.status === 'failure' ? 'bg-red-500' : 'bg-amber-500'}`} />
                          <div>
                            <div className="text-sm font-semibold text-slate-800">{p.repo}</div>
                            <div className="text-[11px] font-medium text-slate-400">{p.pipeline_id} · {new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-slate-600">{p.branch}</span>
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                          p.status === 'success' ? 'bg-emerald-100 text-emerald-700' :
                          p.status === 'failure' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        }`}>{p.status}</span>
                        {p.healed && <span className="inline-flex rounded-full bg-violet-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-700">healed</span>}
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        {p.logs && (
                          <button onClick={() => setLogsViewerData({ logs: p.logs, pipelineName: `${p.repo}/${p.pipeline_id}`, connectionStatus: 'connected' })}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-800">
                            logs
                          </button>
                        )}
                        {p.status === 'failure' && (
                          <button onClick={() => analyzeFailure(p)}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-indigo-500">
                            Analyze
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REPOSITORIES TAB */}
          {tab === 'repositories' && (
            <div>
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Repositories</h1>
                  <p className="text-gray-500 text-sm mt-1">
                    {user.repos?.length || 0} repositories connected from @{user.username || getName()}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-gray-200 px-4 py-3 shadow-sm">
                  <div className="text-xs text-gray-500">Connected repos</div>
                  <div className="text-xl font-semibold text-gray-900">{user.repos?.length || 0}</div>
                </div>
              </div>
              {!user.repos || user.repos.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                  <p className="text-sm text-slate-400">No repositories found. Make sure GitHub is connected.</p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Repository</th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Visibility</th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Language</th>
                        <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Pipeline Runs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {user.repos.map((r, i) => (
                        <tr key={i} className="transition hover:bg-slate-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-semibold text-slate-800">{r.name.split('/')[1] || r.name}</div>
                            <div className="text-xs text-slate-400">{r.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${r.private ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {r.private ? 'Private' : 'Public'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-600">{r.language || '—'}</td>
                          <td className="px-6 py-4 text-right text-sm font-semibold text-slate-800">{pipelines.filter(p => p.repo === r.name).length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* AI ANALYSIS TAB */}
          {tab === 'ai-analysis' && (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-6">AI Analysis</h1>
              {!selected && !analyzing && (
                <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
                  <div className="text-5xl mb-4">🤖</div>
                  <p className="text-gray-500 text-sm">Click "Analyze" on a failed pipeline to see AI analysis here.</p>
                  <button onClick={() => setTab('pipelines')} className="mt-4 text-[#4f46e5] text-sm font-medium hover:underline">
                    Go to Pipelines →
                  </button>
                </div>
              )}
              {analyzing && (
                <div className="bg-white border border-indigo-200 rounded-2xl p-12 text-center">
                  <div className="text-5xl mb-4 animate-pulse">🤖</div>
                  <p className="text-[#4f46e5] font-semibold text-lg mb-2">AI is analyzing your pipeline...</p>
                  <p className="text-gray-400 text-sm">Detecting root cause, classifying error, generating fix</p>
                  <div className="mt-6 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-xs mx-auto">
                    <div className="h-full bg-[#4f46e5] rounded-full animate-pulse w-3/4" />
                  </div>
                </div>
              )}
              {analysis && !analyzing && selected && (
                <div className="space-y-4">
                  {/* Pipeline info */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-3">
                    <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${selected.status === 'failure' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {selected.status}
                    </span>
                    <span className="font-medium text-gray-800">{selected.repo}</span>
                    <span className="text-xs text-gray-400 font-mono">{selected.pipeline_id}</span>
                  </div>

                  {/* Status banner */}
                  {analysis.fix_applied ? (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                      <span className="text-2xl">✅</span>
                      <div>
                        <div className="font-semibold text-green-700">Fix applied — pipeline healed!</div>
                        <div className="text-sm text-green-600 mt-0.5">Pipeline re-run completed successfully</div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
                      <span className="text-2xl">❌</span>
                      <div>
                        <div className="font-semibold text-red-700">Pipeline Failed — AI analysis complete</div>
                        <div className="text-sm text-red-500 mt-0.5">See details and apply the suggested fix below</div>
                      </div>
                    </div>
                  )}

                  <div className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-xl text-indigo-600">✦</div>
                        <div>
                          <div className="text-lg font-semibold text-slate-900">AI Analysis</div>
                          <div className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">GEMINI</div>
                        </div>
                      </div>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">live</span>
                    </div>

                    <div className="mb-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Error type</div>
                        <div className="text-base font-semibold text-slate-800">{analysis.error_type}</div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Category</div>
                        <div className="text-base font-semibold text-slate-800 capitalize">{analysis.category || '—'}</div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Severity</div>
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                          analysis.severity === 'critical' ? 'bg-red-100 text-red-700' :
                          analysis.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                          analysis.severity === 'medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>{analysis.severity || '—'}</span>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Confidence</div>
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div className={`h-full rounded-full ${analysis.confidence > 80 ? 'bg-emerald-500' : analysis.confidence > 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${analysis.confidence}%` }} />
                          </div>
                          <span className={`text-sm font-bold ${analysis.confidence > 80 ? 'text-emerald-600' : analysis.confidence > 50 ? 'text-amber-600' : 'text-red-600'}`}>{analysis.confidence}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Explanation</div>
                      <p className="text-sm leading-6 text-slate-700">{analysis.explanation}</p>
                    </div>

                    <div className="mb-5 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
                      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600">Suggested fix</div>
                      <div className="text-sm leading-6 text-indigo-900">{analysis.fix}</div>
                    </div>

                    {!analysis.fix_applied && (
                      <button
                        onClick={applyFix}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                      >
                        <span>⚡</span>
                        Apply fix & re-run pipeline
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="fixed bottom-8 right-8 z-50">
                <button
                  onClick={() => setAssistantOpen(true)}
                  className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#4f46e5] text-white shadow-2xl shadow-[#4f46e5]/25 transition-transform duration-300 hover:-translate-y-1 hover:scale-105 focus:outline-none"
                >
                  <span className="absolute inset-0 rounded-full bg-[#4f46e5] opacity-30 animate-pulse" />
                  <span className="relative text-2xl">🤖</span>
                </button>
              </div>

              {assistantOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 p-4 sm:items-center sm:justify-center" onClick={() => setAssistantOpen(false)}>
                  <div className="relative w-full max-w-xl rounded-3xl bg-white shadow-2xl ring-1 ring-black/10" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                      <div>
                        <div className="text-lg font-semibold text-gray-900">AI Assistant</div>
                        <div className="text-sm text-gray-500">Ask questions or review suggestions while troubleshooting pipelines.</div>
                      </div>
                      <button onClick={() => setAssistantOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                    </div>
                    <div className="flex flex-col gap-3 px-5 py-4 max-h-[65vh] overflow-hidden">
                      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                        {chatMessages.map((message, idx) => (
                          <div key={idx} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${message.role === 'user' ? 'bg-[#4f46e5] text-white rounded-br-none' : 'bg-gray-50 border border-gray-200 text-gray-700 rounded-bl-none'}`}>
                              {message.role === 'ai' && <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4f46e5]">Assistant</div>}
                              {message.text}
                            </div>
                          </div>
                        ))}
                        {chatLoading && (
                          <div className="flex justify-start">
                            <div className="flex items-center gap-2 rounded-3xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#4f46e5] animate-pulse" /> Typing...
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="rounded-3xl bg-gray-50 p-4">
                        <div className="mb-3 text-sm font-semibold text-gray-700">Suggested prompts</div>
                        <div className="flex flex-wrap gap-2">
                          {['What caused the last failure?', 'Show me fix recommendations', 'How confident is the AI?'].map((suggestion) => (
                            <button
                              key={suggestion}
                              onClick={() => { setChatInput(suggestion); }}
                              className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 hover:border-[#4f46e5] hover:text-[#4f46e5] transition"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-gray-100 px-5 py-4">
                      <div className="flex gap-3">
                        <input
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                          placeholder="Ask the AI assistant..."
                          className="flex-1 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10 transition"
                        />
                        <button
                          onClick={sendChat}
                          disabled={chatLoading || !chatInput.trim()}
                          className="rounded-2xl bg-[#4f46e5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-60"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI INSIGHTS TAB */}
          {tab === 'analytics' && (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
                <p className="text-gray-500 text-sm mt-1">Analytics and visual insights for your pipeline health.</p>
              </div>

              <div className="mb-6 grid gap-4 xl:grid-cols-3">
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-2 text-sm font-semibold text-slate-500">Success Rate</div>
                  <div className="text-4xl font-bold text-emerald-600">{analytics?.success_rate != null ? `${analytics.success_rate}%` : '0%'}</div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-2 text-sm font-semibold text-slate-500">Failure Rate</div>
                  <div className="text-4xl font-bold text-red-600">{analytics?.failure_rate != null ? `${analytics.failure_rate}%` : '0%'}</div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-2 text-sm font-semibold text-slate-500">Auto-Heal Rate</div>
                  <div className="text-4xl font-bold text-indigo-600">{analytics?.auto_heal_rate != null ? `${analytics.auto_heal_rate}%` : '0%'}</div>
                </div>
              </div>

              <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Pipeline trends</h2>
                    <p className="text-sm text-slate-500">Operational health across the selected time window.</p>
                  </div>
                  <div className="inline-flex rounded-full bg-slate-100 p-1">
                    {[7, 30, 90].map(days => (
                      <button
                        key={days}
                        onClick={() => setTrendRange(days)}
                        className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${trendRange === days ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-white'}`}
                      >
                        {days === 7 ? '7 Days' : days === 30 ? '30 Days' : '3 Months'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={Array.from({ length: trendRange }, (_, index) => {
                      const date = new Date();
                      date.setDate(date.getDate() - (trendRange - 1 - index));
                      const key = date.toISOString().slice(0, 10);
                      return {
                        date: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                        success: pipelines.filter((p) => new Date(p.timestamp).toISOString().slice(0, 10) === key && p.status === 'success').length,
                        failure: pipelines.filter((p) => new Date(p.timestamp).toISOString().slice(0, 10) === key && p.status === 'failure').length,
                      }
                    })} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', boxShadow: '0 8px 30px rgba(15, 23, 42, 0.08)' }} />
                      <Legend verticalAlign="top" align="right" height={36} />
                      <Line type="monotone" dataKey="success" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="failure" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Failure reason breakdown</h2>
                    <p className="text-sm text-slate-500">Choose the best chart for your data view.</p>
                  </div>
                  <div className="inline-flex rounded-full bg-slate-100 p-1">
                    {['pie', 'bar'].map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setFailureChartMode(mode)}
                        className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${failureChartMode === mode ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-white'}`}
                      >
                        {mode === 'pie' ? 'Pie Chart' : 'Bar Chart'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4 h-72">
                  {failureChartMode === 'pie' ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={(analytics?.error_types || []).map((item) => ({ name: item.type, value: item.count }))}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={4}
                          label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {(analytics?.error_types || []).map((entry, i) => (
                            <Cell key={entry.type || i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={(analytics?.error_types || []).map((item) => ({ type: item.type, count: item.count }))} margin={{ left: -20 }}>
                        <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }} />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {(analytics?.error_types || []).map((entry, i) => (
                            <Cell key={entry.type || i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {['Dependency Error','Build Error','Deployment Error','Test Failure','Configuration Error','Port Already In Use','Timeout Error','Permission Error','Network Error'].map((label) => {
                    const count = (analytics?.error_types || []).find(item => item.type?.toLowerCase().includes(label.toLowerCase()))?.count || 0
                    return (
                      <div key={label} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                        <span className="text-sm text-slate-700">{label}</span>
                        <span className="text-sm font-semibold text-slate-900">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* AI CHAT TAB */}
          {tab === 'settings' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500 text-sm mt-1">Manage your FixOps account, preferences, and security options.</p>
              </div>

              <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-[#4f46e5] flex items-center justify-center text-white text-2xl font-bold shadow-sm">
                        {getInitial()}
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">{getName()}</h2>
                        <p className="text-sm text-gray-500">{user.email || 'No email provided'}</p>
                        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> GitHub Connected
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 rounded-3xl border border-blue-100 bg-blue-50 p-5">
                      <div className="text-sm font-semibold text-blue-900 mb-2">GitHub Account</div>
                      <p className="text-sm text-blue-700 leading-relaxed">Your GitHub account is connected to FixOps. This allows us to access your repositories and trigger pipelines securely.</p>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">Preferences</h2>
                        <p className="text-sm text-gray-500">Customize your FixOps experience.</p>
                      </div>
                      <span className="text-xs text-gray-400">Updated now</span>
                    </div>
                    <div className="rounded-3xl bg-gray-50 border border-gray-100 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-gray-900">Dark Mode</div>
                          <p className="text-xs text-gray-500">Switch between light and dark theme.</p>
                        </div>
                        <button
                          onClick={() => setDarkMode(prev => !prev)}
                          className={`relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${darkMode ? 'bg-[#4f46e5]' : 'bg-gray-300'}`}
                          aria-label="Toggle dark mode"
                        >
                          <span className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-900">Danger Zone</h2>
                      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-red-600">Caution</span>
                    </div>
                    <div className="space-y-4">
                      <div className="rounded-3xl border border-red-100 bg-red-50 p-4">
                        <div className="text-sm font-semibold text-red-800">Disconnect GitHub</div>
                        <p className="text-xs text-red-600 mt-1">Remove GitHub access from your FixOps account.</p>
                        <button
                          onClick={() => onLogout ? onLogout() : alert('Disconnect action not configured')}
                          className="mt-4 inline-flex items-center justify-center rounded-2xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 transition"
                        >
                          Disconnect
                        </button>
                      </div>
                      <div className="rounded-3xl border border-red-100 bg-red-50 p-4">
                        <div className="text-sm font-semibold text-red-800">Logout</div>
                        <p className="text-xs text-red-600 mt-1">Sign out from your FixOps account.</p>
                        <button
                          onClick={() => onLogout ? onLogout() : alert('Logout action not configured')}
                          className="mt-4 inline-flex items-center justify-center rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'chat' && (
            <div className="flex flex-col" style={{ height: 'calc(100vh - 160px)' }}>
              <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900">AI Chat</h1>
                <p className="text-gray-500 text-sm mt-1">Ask anything about your pipelines and get instant AI answers</p>
              </div>

              <div className="flex-1 bg-white border border-gray-200 rounded-2xl p-5 overflow-y-auto space-y-4 mb-4">
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-lg px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#4f46e5] text-white rounded-br-sm'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 rounded-bl-sm'
                    }`}>
                      {m.role === 'ai' && <span className="text-[#4f46e5] font-semibold mr-1.5 text-xs">🤖 AI</span>}
                      {m.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-50 border border-gray-200 text-gray-400 px-4 py-3 rounded-2xl rounded-bl-sm text-sm flex items-center gap-2">
                      <span className="text-[#4f46e5] text-xs font-semibold">🤖 AI</span>
                      <span>Thinking...</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendChat()}
                  placeholder="Ask about your pipeline failures, fixes, or DevOps best practices..."
                  className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10 transition-all"
                />
                <button
                  onClick={sendChat}
                  disabled={chatLoading || !chatInput.trim()}
                  className="bg-[#4f46e5] hover:bg-[#4338ca] disabled:opacity-50 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors"
                >
                  Send
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Logs Viewer */}
      {logsViewerData && (
        <LogsViewer
          logs={logsViewerData.logs}
          pipelineName={logsViewerData.pipelineName}
          connectionStatus={logsViewerData.connectionStatus}
          onClose={() => setLogsViewerData(null)}
        />
      )}
    </div>
  )
}
