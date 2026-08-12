import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { aiAPI } from '../services/api'

export default function ChatPanel({ pipeline }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hi! I'm your DevOps AI. Ask me anything about your pipelines, errors, or fixes." }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const q = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: q }])
    setLoading(true)
    try {
      const res = await aiAPI.chat({ question: q, pipeline_id: pipeline?.pipeline_id || '' })
      setMessages(prev => [...prev, { role: 'ai', text: res.data.answer }])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I could not reach the AI service.' }])
    }
    setLoading(false)
  }

  const suggestions = [
    'Why did my pipeline fail?',
    'How do I fix dependency errors?',
    'What causes flaky tests?',
  ]

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 180px)' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">AI Chat</h2>
          <p className="text-xs text-gray-600 mt-0.5">Powered by Gemini AI</p>
        </div>
        {pipeline && (
          <div className="text-xs bg-violet-900/30 border border-violet-800/40 text-violet-300 px-3 py-1.5 rounded-lg">
            Context: {pipeline.repo}
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {suggestions.map(s => (
            <button
              key={s}
              onClick={() => { setInput(s) }}
              className="text-xs bg-gray-800/60 hover:bg-gray-700/60 border border-gray-700/50 text-gray-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 bg-gray-900/40 border border-gray-800/60 rounded-2xl p-4 overflow-auto space-y-3 mb-4">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-lg px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-violet-600/80 text-white rounded-br-sm'
                  : 'bg-gray-800/80 text-gray-200 border border-gray-700/50 rounded-bl-sm'
              }`}>
                {m.role === 'ai' && <span className="text-violet-400 mr-1.5 text-xs">🤖</span>}
                {m.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-gray-800/80 border border-gray-700/50 text-gray-500 px-4 py-3 rounded-2xl rounded-bl-sm text-sm flex items-center gap-2">
              <span className="text-violet-400 text-xs">🤖</span>
              <span className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.span key={i} animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 bg-gray-500 rounded-full inline-block" />
                ))}
              </span>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about your pipeline failure..."
          className="flex-1 bg-gray-900/60 border border-gray-700/60 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20 transition-all placeholder-gray-600"
        />
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={send}
          disabled={loading || !input.trim()}
          className="bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white px-5 py-3 rounded-xl text-sm font-medium transition-colors"
        >
          Send
        </motion.button>
      </div>
    </div>
  )
}