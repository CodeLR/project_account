const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? '/api' : 'https://marketpilot-api-8whv.onrender.com')

const REFRESH_KEY = 'mp_refresh_token'
let accessToken = null
let refreshPromise = null

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY)
}

export function setTokens({ access_token, refresh_token }) {
  accessToken = access_token
  if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token)
}

export function clearTokens() {
  accessToken = null
  localStorage.removeItem(REFRESH_KEY)
}

function formatDetail(detail) {
  if (!detail) return null
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join('; ')
  return JSON.stringify(detail)
}

// Refresh tokens rotate on every use, so concurrent 401s must share one refresh call
function refreshOnce() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh_token = getRefreshToken()
      if (!refresh_token) return false
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token }),
      })
      if (!res.ok) {
        clearTokens()
        return false
      }
      setTokens(await res.json())
      return true
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const send = () =>
    fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })

  if (auth && !accessToken) await refreshOnce()
  let res = await send()
  if (auth && res.status === 401 && (await refreshOnce())) res = await send()

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(formatDetail(data?.detail) || `Ошибка ${res.status}`)
    error.status = res.status
    throw error
  }
  return data
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (name, email, password) =>
    request('/auth/register', { method: 'POST', body: { name, email, password } }),
  logout: (refresh_token) => request('/auth/logout', { method: 'POST', body: { refresh_token } }),
  me: () => request('/user/me', { auth: true }),

  listCompanies: (country) =>
    request(`/companies/${country ? `?country=${encodeURIComponent(country)}` : ''}`, { auth: true }),
  createCompany: (data) => request('/companies/', { method: 'POST', body: data, auth: true }),
  updateCompany: (id, data) => request(`/companies/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteCompany: (id) => request(`/companies/${id}`, { method: 'DELETE', auth: true }),

  runAgent: (filters) => request('/clay/companies', { method: 'POST', body: filters, auth: true }),
}
