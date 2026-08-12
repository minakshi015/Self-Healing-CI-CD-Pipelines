import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'
import { aiAPI } from '../services/api'

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function AnalyticsPanel() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    aiAPI.getAnalytics()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!data) return (
    <div className="text-center py-20 text-gray-600">Failed to load analytics</div>
  )

  return (
    <div>
      <h2 className="text-lg font-semibold text-white mb-6">Analytics</h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total analyses', value: data.total, color: 'text-violet-400' },
          { label: 'Fixes applied', value: data.fixed, color: 'text-green-400' },
          { label: 'Avg confidence', value: `${data.avg_confidence}%`, color: 'text-blue-400' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-gray-900/60 border border-gray-800/60 rounded-xl p-5 text-center"
          >
            <div className={`text-3xl font-bold mb-1 ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-600">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-900/60 border border-gray-800/60 rounded-xl p-5"
        >
          <div className="text-sm font-medium text-gray-400 mb-4">Most common errors</div>
          {data.error_types.length === 0 ? (
            <div className="text-center text-gray-700 py-8 text-sm">No data yet — run some pipelines</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.error_types} margin={{ left: -20 }}>
                <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, fontSize: 12 }}
                  cursor={{ fill: 'rgba(139,92,246,0.05)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.error_types.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-900/60 border border-gray-800/60 rounded-xl p-5"
        >
          <div className="text-sm font-medium text-gray-400 mb-4">Error categories</div>
          {data.categories.length === 0 ? (
            <div className="text-center text-gray-700 py-8 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={data.categories} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={75} label={({ category }) => category}>
                  {data.categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>
    </div>
  )
}