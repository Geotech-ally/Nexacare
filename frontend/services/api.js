import axios from 'axios'
import { clearAuthStorage } from '../utils/helpers'

// Config
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:8000'

const PUBLIC_ENDPOINTS = [
  { path: '/auth/token/', methods: ['post'] },
  { path: '/auth/token/refresh/', methods: ['post'] },
  { path: '/users/', methods: ['post'] },
]

const getPathname = (config = {}) => {
  try {
    return new URL(config.url || '', config.baseURL || window.location.origin).pathname
  } catch {
    return config.url || ''
  }
}

const isPublicEndpoint = (config = {}) => {
  const path = getPathname(config)
  const method = (config.method || 'get').toLowerCase()

  return PUBLIC_ENDPOINTS.some(
    (endpoint) => endpoint.path === path && endpoint.methods.includes(method)
  )
}

const removeAuthorizationHeader = (headers) => {
  if (!headers) return

  if (typeof headers.delete === 'function') {
    headers.delete('Authorization')
    headers.delete('authorization')
    return
  }

  delete headers.Authorization
  delete headers.authorization
}

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to protected requests
apiClient.interceptors.request.use(
  (config) => {
    if (isPublicEndpoint(config)) {
      removeAuthorizationHeader(config.headers)
      return config
    }

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      if (!config.headers) {
        config.headers = {}
      }
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isPublicEndpoint(error.config)) {
      clearAuthStorage()
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth-expired'))
      }
    }
    return Promise.reject(error)
  }
)

/**
 * Wrapper for API calls - preserved from vanilla JS apiFetch
 */
export const apiFetch = async (path, options = {}) => {
  try {
    const method = options.method?.toUpperCase() || 'GET'
    const response = await apiClient({
      url: path,
      method,
      data: options.body ? JSON.parse(options.body) : undefined,
      ...options,
    })
    return response.data
  } catch (error) {
    const message = error.response?.data?.detail || error.message
    throw new Error(message)
  }
}

/**
 * Auth APIs
 */
export const authAPI = {
  login: (username, password) =>
    apiFetch('/auth/token/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  refresh: (refreshToken) =>
    apiFetch('/auth/token/refresh/', {
      method: 'POST',
      body: JSON.stringify({ refresh: refreshToken }),
    }),

  getMe: () => apiFetch('/auth/me/'),

  register: (userData) =>
    apiFetch('/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  changePassword: (currentPassword, newPassword) =>
    apiFetch('/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }),
}

/**
 * Patient APIs
 */
export const patientAPI = {
  list: (query = '') => apiFetch(`/patients/?search=${query}`),

  get: (id) => apiFetch(`/patients/${id}/`),

  create: (data) =>
    apiFetch('/patients/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiFetch(`/patients/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    apiFetch(`/patients/${id}/`, {
      method: 'DELETE',
    }),

  markDeceased: (id) =>
    apiFetch(`/patients/${id}/mark_deceased/`, {
      method: 'POST',
    }),
}

/**
 * Appointment APIs
 */
export const appointmentAPI = {
  list: (query = '') => apiFetch(`/appointments/?search=${query}`),

  get: (id) => apiFetch(`/appointments/${id}/`),

  create: (data) =>
    apiFetch('/appointments/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiFetch(`/appointments/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    apiFetch(`/appointments/${id}/`, {
      method: 'DELETE',
    }),
}

/**
 * Invoice APIs
 */
export const invoiceAPI = {
  list: (query = '') => apiFetch(`/invoices/?search=${query}`),

  get: (id) => apiFetch(`/invoices/${id}/`),

  create: (data) =>
    apiFetch('/invoices/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiFetch(`/invoices/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
}

/**
 * Payment APIs
 */
export const paymentAPI = {
  list: (query = '') => apiFetch(`/payments/?search=${query}`),

  get: (id) => apiFetch(`/payments/${id}/`),

  create: (data) =>
    apiFetch('/payments/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

/**
 * User APIs
 */
export const userAPI = {
  list: () => apiFetch('/users/'),

  get: (id) => apiFetch(`/users/${id}/`),

  create: (data) =>
    apiFetch('/users/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiFetch(`/users/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
}

export default apiClient
