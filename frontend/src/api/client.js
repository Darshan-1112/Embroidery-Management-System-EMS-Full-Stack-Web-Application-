import axios from 'axios'
import { mockAuth, mockDashboard, mockOrdersApi, mockInvoicesApi, mockMachinesApi, mockInventoryApi } from './mockClient'

// ============================================
// TOGGLE THIS TO USE MOCK DATA OR REAL API
// ============================================
const USE_MOCK_DATA = false  // Set to true for mock data, false for real backend
// ============================================

const API_BASE = 'http://localhost:5000/api'

const client = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('ems_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Add response interceptor to handle 401 errors
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage and redirect to login
      localStorage.removeItem('ems_token')
      localStorage.removeItem('ems_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Real API implementations
const realAuth = {
  login: (email, password) => 
    client.post('/auth/login', { email, password })
}

const realDashboard = {
  getStats: () => client.get('/dashboard/stats')
}

const realOrders = {
  getAll: (page = 1, q = '', status = '') => 
    client.get(`/orders?page=${page}&q=${q}&status=${status}`),
  getOne: (id) => client.get(`/orders/${id}`),
  create: (data) => client.post('/orders', data),
  update: (id, data) => client.put(`/orders/${id}`, data),
  delete: (id) => client.delete(`/orders/${id}`),
  generateInvoice: (id) => client.post(`/orders/${id}/invoice`)
}

const realInvoices = {
  getAll: (page = 1, status = '') => 
    client.get(`/invoices?page=${page}&status=${status}`),
  markPaid: (id) => client.put(`/invoices/${id}/paid`),
  downloadPdf: (id) => 
    client.get(`/invoices/${id}/pdf`, { responseType: 'blob' })
}

const realMachines = {
  getAll: () => client.get('/machines'),
  getOne: (id) => client.get(`/machines/${id}`),
  create: (data) => client.post('/machines', data),
  update: (id, data) => client.put(`/machines/${id}`, data),
  updateStatus: (id, status) => client.put(`/machines/${id}/status`, { status }),
  delete: (id) => client.delete(`/machines/${id}`)
}

const realInventory = {
  getAll: () => client.get('/threads'),
  getOne: (id) => client.get(`/threads/${id}`),
  create: (data) => client.post('/threads', data),
  update: (id, data) => client.put(`/threads/${id}`, data),
  adjustStock: (id, change) => client.post(`/threads/${id}/adjust`, { change }),
  delete: (id) => client.delete(`/threads/${id}`)
}

const realDesigns = {
  getAll: () => client.get('/designs'),
  getOne: (id) => client.get(`/designs/${id}`),
  create: (data) => client.post('/designs', data),
  update: (id, data) => client.put(`/designs/${id}`, data),
  delete: (id) => client.delete(`/designs/${id}`)
}

const realProductionLogs = {
  getAll: (page = 1, machineId = '', shift = '') => 
    client.get(`/production-logs?page=${page}&machineId=${machineId}&shift=${shift}`),
  getOne: (id) => client.get(`/production-logs/${id}`),
  create: (data) => client.post('/production-logs', data),
  update: (id, data) => client.put(`/production-logs/${id}`, data),
  delete: (id) => client.delete(`/production-logs/${id}`)
}

const realEmployees = {
  getAll: () => client.get('/employees'),
  getOne: (id) => client.get(`/employees/${id}`),
  getDashboard: (id) => client.get(`/employees/${id}/dashboard`),
  getLogs: (id) => client.get(`/employees/${id}/logs`),
  create: (data) => client.post('/employees', data),
  update: (id, data) => client.put(`/employees/${id}`, data),
  delete: (id) => client.delete(`/employees/${id}`)
}

// Export either mock or real based on USE_MOCK_DATA flag
export const auth = USE_MOCK_DATA ? mockAuth : realAuth
export const dashboard = USE_MOCK_DATA ? mockDashboard : realDashboard
export const orders = USE_MOCK_DATA ? mockOrdersApi : realOrders
export const invoices = USE_MOCK_DATA ? mockInvoicesApi : realInvoices
export const machines = USE_MOCK_DATA ? mockMachinesApi : realMachines
export const inventory = USE_MOCK_DATA ? mockInventoryApi : realInventory
export const designs = realDesigns
export const productionLogs = realProductionLogs
export const employees = realEmployees

export default client
