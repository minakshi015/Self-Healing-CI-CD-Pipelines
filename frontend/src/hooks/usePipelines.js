import { useState, useEffect, useCallback } from 'react'
import { pipelineAPI, aiAPI } from '../services/api'

export default function usePipelines() {
  const [pipelines, setPipelines] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPipelines = useCallback(async () => {
    try {
      const res = await pipelineAPI.getAll()
      setPipelines(res.data)
      setError(null)
    } catch (e) {
      setError('Failed to fetch pipelines')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await aiAPI.getAnalytics()
      setAnalytics(res.data)
    } catch (e) {
      // Keep dashboard responsive when analytics API is unavailable.
      setAnalytics(null)
    }
  }, [])

  useEffect(() => {
    fetchPipelines()
    fetchAnalytics()
    const t = setInterval(() => { fetchPipelines(); fetchAnalytics() }, 15000)
    return () => clearInterval(t)
  }, [fetchPipelines, fetchAnalytics])

  return { pipelines, analytics, loading, error, refetch: fetchPipelines }
}