import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const SEVERITY = {
  low: 'text-green-400 bg-green-900/30 border-green-800/40',
  medium: 'text-yellow-400 bg-yellow-900/30 border-yellow-800/40',
  high: 'text-orange-400 bg-orange-900/30 border-orange-800/40',
  critical: 'text-red-400 bg-red-900/30 border-red-800/40',
}

export default function AIAnalysisCard({ analysis, analyzing, pipeline, onApplyFix }) {
  const [fixed, setFixed] = useState(false)

  const handleFix = async () => {
    await onApplyFix()
    setFixed(true)
  }

  if (!pipeline && !analyzing) return (
    <div className="text-center py-24 text-gray-700">
      <div className="text-5xl mb-4 opacity-20">🤖</div>
      <p className="text-base mb-1">No analysis yet</p>
      <p className="text-sm">Click "Analyze" on a failed pipeline</p>
    </div>
  )

  return (
    <div>
      <h2 className="text-lg font-semibold text-white mb-5">AI Analysis</h2>

      {pipeline && (
        <div className="bg-gray-900/60 border border-gray-800/60 rounded-xl p-4 mb-4 flex items-center gap-3">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
            pipeline.status === 'failure' ? 'bg-red-900/30 text-red-400 border-red-800/40' : 'bg-green-900/30 text-green-400 border-green-800/40'
          }`}>{pipeline.status}</span>
          <span className="text-sm text-gray-300">{pipeline.repo}</span>
          <span className="text-xs text-gray-600 font-mono">{pipeline.pipeline_id}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {analyzing && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-gray-900/60 border border-violet-800/40 rounded-2xl p-10 text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-5xl mb-5"
            >🤖</motion.div>
            <p className="text-violet-300 font-medium text-lg mb-2">Analyzing pipeline logs...</p>
            <p className="text-gray-600 text-sm mb-6">AI is detecting root cause and generating fix</p>
            <div className="w-full max-w-xs mx-auto h-1 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '100%'] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                className="h-full w-1/2 bg-gradient-to-r from-transparent via-violet-500 to-transparent rounded-full"
              />
            </div>
          </motion.div>
        )}

        {analysis && !analyzing && (
          <motion.div key="analysis" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* Status banner */}
            {fixed || analysis.fix_applied ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-900/20 border border-green-800/40 rounded-xl p-4 flex items-center gap-3 mb-4"
              >
                <span className="text-2xl">✅</span>
                <div>
                  <div className="font-medium text-green-400">Fix applied — pipeline healed!</div>
                  <div className="text-sm text-green-600 mt-0.5">Pipeline re-run completed successfully</div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-red-900/15 border border-red-800/30 rounded-xl p-4 flex items-center gap-3 mb-4">
                <span className="text-2xl">❌</span>
                <div>
                  <div className="font-medium text-red-400">Pipeline Failed</div>
                  <div className="text-sm text-red-600 mt-0.5">AI analysis complete — see details below</div>
                </div>
              </div>
            )}

            {/* Analysis card */}
            <div className="bg-gray-900/60 border border-violet-800/30 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🤖</span>
                  <span className="font-semibold text-violet-300">AI Analysis</span>
                </div>
                <span className="text-xs text-gray-600 bg-gray-800/60 px-2 py-1 rounded-lg border border-gray-700/50">
                  Powered by Gemini AI
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Error type', value: analysis.error_type },
                  { label: 'Category', value: analysis.category || '—' },
                ].map(item => (
                  <div key={item.label} className="bg-gray-800/50 border border-gray-700/40 rounded-xl p-3">
                    <div className="text-xs text-gray-600 mb-1">{item.label}</div>
                    <div className="font-medium text-white text-sm capitalize">{item.value}</div>
                  </div>
                ))}

                <div className="bg-gray-800/50 border border-gray-700/40 rounded-xl p-3">
                  <div className="text-xs text-gray-600 mb-1.5">Severity</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${SEVERITY[analysis.severity] || 'text-gray-400 bg-gray-800 border-gray-700'}`}>
                    {analysis.severity || '—'}
                  </span>
                </div>

                <div className="bg-gray-800/50 border border-gray-700/40 rounded-xl p-3">
                  <div className="text-xs text-gray-600 mb-2">Confidence</div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.confidence}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          analysis.confidence > 80 ? 'bg-green-500' :
                          analysis.confidence > 50 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                      />
                    </div>
                    <span className={`text-sm font-bold tabular-nums ${
                      analysis.confidence > 80 ? 'text-green-400' :
                      analysis.confidence > 50 ? 'text-yellow-400' : 'text-red-400'
                    }`}>{analysis.confidence}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 border border-gray-700/40 rounded-xl p-4 mb-4">
                <div className="text-xs text-gray-600 mb-2">Explanation</div>
                <p className="text-sm text-gray-200 leading-relaxed">{analysis.explanation}</p>
              </div>

              <div className="bg-violet-950/40 border border-violet-800/30 rounded-xl p-4 mb-5">
                <div className="flex items-center gap-1.5 text-xs text-violet-400 mb-2">
                  <span>🤖</span> AI Suggestion
                </div>
                <code className="text-sm text-violet-200 font-mono leading-relaxed">{analysis.fix}</code>
              </div>

              {!fixed && !analysis.fix_applied && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleFix}
                  className="w-full bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white rounded-xl py-3 font-medium transition-all flex items-center justify-center gap-2"
                >
                  <span>⚡</span> Apply Fix & Re-run Pipeline
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}