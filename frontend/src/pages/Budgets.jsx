import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { budgetAPI, categoryAPI } from '../services/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function Budgets() {
  const { user } = useAuthStore()
  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [formData, setFormData] = useState({
    amount: '',
    period: 'MONTHLY',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(new Date().setMonth(new Date().getMonth() + 1)), 'yyyy-MM-dd'),
    categoryId: '',
    alertThreshold: 80,
    alertEnabled: true,
  })

  useEffect(() => {
    fetchBudgets()
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll()
      setCategories(response.data.filter(cat => cat.type === 'EXPENSE'))
      if (response.data.length > 0 && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: response.data[0].id.toString() }))
      }
    } catch (error) {
      toast.error('Failed to load categories')
    }
  }

  const fetchBudgets = async () => {
    try {
      const response = await budgetAPI.getAll()
      setBudgets(response.data)
    } catch (error) {
      toast.error('Failed to load budgets')
    }
  }

  const openModal = (budget = null) => {
    if (budget) {
      setEditingBudget(budget)
      setFormData({
        amount: budget.amount,
        period: budget.period,
        startDate: budget.startDate,
        endDate: budget.endDate,
        categoryId: budget.categoryId.toString(),
        alertThreshold: budget.alertThreshold,
        alertEnabled: budget.alertEnabled,
      })
    }
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingBudget(null)
    setFormData({
      amount: '',
      period: 'MONTHLY',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(new Date(new Date().setMonth(new Date().getMonth() + 1)), 'yyyy-MM-dd'),
      categoryId: categories.length > 0 ? categories[0].id.toString() : '',
      alertThreshold: 80,
      alertEnabled: true,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const budgetData = {
      ...formData,
      amount: parseFloat(formData.amount),
      categoryId: parseInt(formData.categoryId),
      alertThreshold: parseInt(formData.alertThreshold),
    }

    try {
      if (editingBudget) {
        await budgetAPI.update(editingBudget.id, budgetData)
        toast.success('Budget updated successfully!')
      } else {
        await budgetAPI.create(budgetData)
        toast.success('Budget created successfully!')
      }
      fetchBudgets()
      closeModal()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save budget')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetAPI.delete(id)
        toast.success('Budget deleted successfully!')
        fetchBudgets()
      } catch (error) {
        toast.error('Failed to delete budget')
      }
    }
  }

  const getProgressColor = (percentage) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 70) return 'bg-orange-500'
    return 'bg-emerald-500'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between glass-card">
        <div>
          <h1 className="text-3xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">Budgets</h1>
          <p className="text-gray-400 text-sm">Manage your spending limits</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => {
          const percentage = (budget.spent / budget.amount) * 100
          return (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-lg text-gray-200">{budget.categoryName}</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openModal(budget)}
                    className="p-2 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 rounded-xl transition-all duration-300"
                  >
                    <Edit2 size={16} className="text-emerald-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="p-2 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 rounded-xl transition-all duration-300"
                  >
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Spent</span>
                    <span className="text-gray-200">${budget.spent.toFixed(2)} / ${budget.amount.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${getProgressColor(percentage)} transition-all duration-300`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}% used</p>
                </div>

                <div className="flex items-center justify-between text-sm pt-3 border-t border-white/10">
                  <span className="text-gray-400">Period</span>
                  <span className="text-gray-300">{budget.period}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Duration</span>
                  <span className="text-gray-300">
                    {format(new Date(budget.startDate), 'MMM dd')} - {format(new Date(budget.endDate), 'MMM dd')}
                  </span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {budgets.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card text-center py-16"
        >
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-2">No Budgets Yet</h2>
          <p className="text-gray-400 mb-6">Create your first budget to track your spending</p>
          <button onClick={() => openModal()} className="btn-primary">
            Create Budget
          </button>
        </motion.div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-lg my-8 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-6">
              {editingBudget ? 'Edit Budget' : 'Create New Budget'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Budget Amount</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="input-field"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Period</label>
                <select
                  value={formData.period}
                  onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                  className="input-field"
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="QUARTERLY">Quarterly</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">End Date</label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Alert Threshold (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.alertThreshold}
                  onChange={(e) => setFormData({ ...formData, alertThreshold: e.target.value })}
                  className="input-field"
                  placeholder="80"
                />
                <p className="text-xs text-gray-500 mt-1">Get notified when spending reaches this percentage</p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="alertEnabled"
                  checked={formData.alertEnabled}
                  onChange={(e) => setFormData({ ...formData, alertEnabled: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 bg-white/5 border-white/10 rounded focus:ring-emerald-500"
                />
                <label htmlFor="alertEnabled" className="text-sm text-gray-400">Enable spending alerts</label>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editingBudget ? 'Update Budget' : 'Create Budget'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
