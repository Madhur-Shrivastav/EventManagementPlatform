
import axios from 'axios'

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL,

  headers: {
    'Content-Type': 'application/json'
  },

  timeout: 25000
})

// Attach organizer JWT when available.
// Public participant registration does not require authentication.
api.interceptors.request.use(config => {
  const token = localStorage.getItem('access_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle expired organizer sessions.
api.interceptors.response.use(
  response => response,

  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')

      if (
        !window.location.pathname.startsWith('/auth')
      ) {
        window.location.assign('/auth?expired=1')
      }
    }

    return Promise.reject(error)
  }
)

// Extract meaningful messages from API Gateway / Lambda responses.
export const getErrorMessage = error => {
  const data = error?.response?.data

  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)

      return (
        parsed.error ||
        parsed.detail ||
        parsed.message ||
        error.message ||
        'Something went wrong. Please try again.'
      )
    } catch {
      return data
    }
  }

  return (
    data?.error ||
    data?.detail ||
    data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  )
}

export default api
