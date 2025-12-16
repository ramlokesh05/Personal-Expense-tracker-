import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: 'http://172.18.112.1:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
}

export const expenseAPI = {
  getAll: (userId) => api.get(`/expenses/user/${userId}`),
  getByDateRange: (userId, startDate, endDate) => 
    api.get(`/expenses/user/${userId}/range`, { params: { startDate, endDate } }),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
}

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getDefault: () => api.get('/categories/default'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
}

export const budgetAPI = {
  getAll: () => api.get('/budgets'),
  create: (data) => api.post('/budgets', data),
  update: (id, data) => api.put(`/budgets/${id}`, data),
  delete: (id) => api.delete(`/budgets/${id}`),
}

export const savingsAPI = {
  getAll: () => api.get('/savings'),
  create: (data) => api.post('/savings', data),
  update: (id, data) => api.put(`/savings/${id}`, data),
  delete: (id) => api.delete(`/savings/${id}`),
  contribute: (id, amount) => api.put(`/savings/${id}/contribute`, amount),
}

export const analyticsAPI = {
  getMonthly: (userId, year, month) => 
    api.get(`/analytics/monthly/${userId}`, { params: { year, month } }),
  getYearly: (userId, year) => 
    api.get(`/analytics/yearly/${userId}`, { params: { year } }),
}

export const predictionAPI = {
  getSpendingPrediction: (userId) => api.get(`/predictions/spending/${userId}`),
}

export const reportAPI = {
  downloadPDF: (userId, year, month) => 
    api.get(`/reports/pdf/${userId}`, { 
      params: { year, month },
      responseType: 'blob'
    }),
  downloadExcel: (userId, year, month) => 
    api.get(`/reports/excel/${userId}`, { 
      params: { year, month },
      responseType: 'blob'
    }),
}

export default api
