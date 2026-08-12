import axios from 'axios'

const LOCALHOST = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
export const API_BASE = LOCALHOST ? 'http://localhost:8000' : 'http://backend:8000'
export const WS_BASE = LOCALHOST ? 'ws://localhost:8000' : 'ws://backend:8000'
const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('autoheal_token')
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authAPI = {
  githubAuthURL: () => `${API_BASE}/auth/github/login`,
  getProfile: () => api.get('/user/profile'),
  getRepos: () => api.get('/repos'),
}

export const pipelineAPI = {
  getAll: () => api.get('/pipelines'),
  run: (data) => api.post('/run-pipeline', data),
  getRepos: () => api.get('/repos'),
}

export const aiAPI = {
  analyzeLogs: (data) => api.post('/analyze-logs', data),
  chat: (data) => api.post('/chat', data),
  applyFix: (data) => api.post('/apply-fix', data),
  getAnalyses: () => api.get('/analyses'),
  getAnalytics: () => api.get('/analytics'),
}

export default api