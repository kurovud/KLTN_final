import axios from 'axios'

const primaryBaseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const fallbackBaseURL = primaryBaseURL.includes(':5000')
  ? primaryBaseURL.replace(':5000', ':8000')
  : primaryBaseURL.includes(':8000')
    ? primaryBaseURL.replace(':8000', ':5000')
    : 'http://localhost:8000/api'

const baseUrls = [...new Set([primaryBaseURL, fallbackBaseURL].filter(Boolean))]

const api = axios.create({
  baseURL: primaryBaseURL,
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function authHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders }
  const token = localStorage.getItem('token')
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

export function getApiBaseUrls() {
  return baseUrls
}

export async function requestJson(method, url, { data, params, headers, responseType = 'json' } = {}) {
  let lastError = null

  for (const baseURL of baseUrls) {
    try {
      const response = await axios.request({
        baseURL,
        url,
        method,
        data,
        params,
        headers: authHeaders(headers),
        responseType,
        timeout: 15000,
      })
      return response
    } catch (error) {
      lastError = error
      if (error?.response) {
        throw error
      }
    }
  }

  throw lastError
}

export default api
