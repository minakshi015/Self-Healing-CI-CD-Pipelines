import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const LEVEL_COLORS = {
  INFO: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  SUCCESS: 'bg-green-500/20 text-green-400 border-green-500/30',
  WARN: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  ERROR: 'bg-red-500/20 text-red-400 border-red-500/30'
}

const LEVEL_BADGES = {
  INFO: 'INFO',
  SUCCESS: 'SUCCESS',
  WARN: 'WARN',
  ERROR: 'ERROR'
}

export default function LogsViewer({ logs, pipelineName = 'pipeline.log', connectionStatus = 'connected', onClose }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [levelFilter, setLevelFilter] = useState('All')
  const [viewRaw, setViewRaw] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Parse logs if it's a string, otherwise assume it's an array
  const parsedLogs = useMemo(() => {
    if (Array.isArray(logs)) return logs
    if (typeof logs === 'string') {
      // Simple parsing: assume each line is a log entry
      return logs.split('\n').map((line, index) => {
        const match = line.match(/^\[(\w+)\]\s*(.*)$/)
        if (match) {
          return { level: match[1].toUpperCase(), message: match[2], timestamp: new Date().toISOString(), id: index }
        }
        return { level: 'INFO', message: line, timestamp: new Date().toISOString(), id: index }
      }).filter(log => log.message.trim())
    }
    return []
  }, [logs])

  const filteredLogs = useMemo(() => {
    return parsedLogs.filter(log => {
      const matchesSearch = searchTerm === '' || log.message.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesLevel = levelFilter === 'All' || log.level === levelFilter
      return matchesSearch && matchesLevel
    })
  }, [parsedLogs, searchTerm, levelFilter])

  const downloadLogs = () => {
    const content = viewRaw
      ? filteredLogs.map(log => `[${log.level}] ${log.message}`).join('\n')
      : filteredLogs.map(log => `${new Date(log.timestamp).toLocaleString()} [${log.level}] ${log.message}`).join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${pipelineName}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearLogs = () => {
    if (confirmDelete) {
      // In a real app, this would call an API to clear logs
      alert('Logs cleared (this is a demo)')
      setConfirmDelete(false)
    } else {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <span className="text-sm text-gray-400 font-mono">{pipelineName}</span>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-lg leading-none">✕</button>
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800/50">
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 w-48"
                />
                <div className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</div>
              </div>

              {/* Level Filter */}
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="px-3 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="All">All Levels</option>
                <option value="INFO">Info</option>
                <option value="SUCCESS">Success</option>
                <option value="WARN">Warning</option>
                <option value="ERROR">Error</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              {/* View Raw Toggle */}
              <button
                onClick={() => setViewRaw(!viewRaw)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  viewRaw ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {viewRaw ? 'Formatted' : 'Raw'}
              </button>

              {/* Download */}
              <button
                onClick={downloadLogs}
                className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                📥 Download
              </button>

              {/* Delete */}
              <button
                onClick={clearLogs}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  confirmDelete ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {confirmDelete ? 'Confirm Delete' : '🗑️ Clear'}
              </button>
            </div>
          </div>

          {/* Logs Content */}
          <div className="flex-1 overflow-auto p-4 bg-gray-900 min-h-0">
            {viewRaw ? (
              <pre className="text-xs text-green-400 font-mono leading-relaxed whitespace-pre-wrap">
                {filteredLogs.map(log => `[${log.level}] ${log.message}`).join('\n')}
              </pre>
            ) : (
              <div className="space-y-2">
                {filteredLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-800/50 transition-colors">
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded border ${LEVEL_COLORS[log.level] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
                      {LEVEL_BADGES[log.level] || log.level}
                    </span>
                    <div className="flex-1 text-sm text-gray-300 font-mono leading-relaxed">
                      {log.message}
                    </div>
                    <span className="text-xs text-gray-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
                {filteredLogs.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    {searchTerm || levelFilter !== 'All' ? 'No logs match your filters' : 'No logs available'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Status Bar */}
          <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-t border-gray-700">
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                {connectionStatus}
              </span>
              <span>{pipelineName}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-gray-700 text-gray-300 rounded-full text-xs font-medium">
                {filteredLogs.length} entries
              </span>
              <span className="flex items-center gap-1 text-xs text-green-400">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                live
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}