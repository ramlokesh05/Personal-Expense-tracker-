import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Filter } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { expenseAPI, categoryAPI } from '../services/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function Expenses() {
  const { user } = useAuthStore()
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    icon: '📦',
    color: '#9E9E9E'
  })
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    categoryId: '',
    paymentMethod: 'CASH',
    merchant: '',
    notes: ''
  })

  useEffect(() => {
    fetchExpenses()
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll()
      setCategories(response.data)
      // Set default category to first EXPENSE category
      const expenseCategories = response.data.filter(cat => cat.type === 'EXPENSE')
      if (expenseCategories.length > 0 && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: expenseCategories[0].id.toString() }))
      }
    } catch (error) {
      toast.error('Failed to load categories')
    }
  }

  const fetchExpenses = async () => {
    try {
      const response = await expenseAPI.getAll(user.userId)
      setExpenses(response.data)
    } catch (error) {
      toast.error('Failed to load expenses')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        userId: user.userId,
        amount: parseFloat(formData.amount),
        categoryId: parseInt(formData.categoryId)
      }

      if (editingExpense) {
        await expenseAPI.update(editingExpense.id, data)
        toast.success('Expense updated!')
      } else {
        await expenseAPI.create(data)
        toast.success('Expense added!')
      }

      fetchExpenses()
      closeModal()
    } catch (error) {
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error 
        || error.message 
        || 'Failed to save expense'
      
      toast.error(errorMessage, {
        duration: 5000,
      })
      console.error('Save expense error:', error.response?.data || error)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this expense?')) {
      try {
        await expenseAPI.delete(id)
        toast.success('Expense deleted')
        fetchExpenses()
      } catch (error) {
        const errorMessage = error.response?.data?.message 
          || error.response?.data?.error 
          || 'Failed to delete expense'
        
        toast.error(errorMessage)
        console.error('Delete expense error:', error.response?.data || error)
      }
    }
  }

  const openModal = (expense = null) => {
    if (expense) {
      setEditingExpense(expense)
      setFormData({
        amount: expense.amount,
        description: expense.description,
        date: expense.date,
        categoryId: expense.categoryId,
        paymentMethod: expense.paymentMethod,
        merchant: expense.merchant || '',
        notes: expense.notes || ''
      })
    }
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingExpense(null)
    setFormData({
      amount: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      categoryId: categories.length > 0 ? categories[0].id.toString() : '',
      paymentMethod: 'CASH',
      merchant: '',
      notes: ''
    })
  }

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    try {
      await categoryAPI.create({
        ...newCategory,
        type: 'EXPENSE',
        isDefault: false
      })
      toast.success('Category created!')
      fetchCategories()
      setShowCategoryModal(false)
      setNewCategory({
        name: '',
        description: '',
        icon: '📦',
        color: '#9E9E9E'
      })
    } catch (error) {
      toast.error('Failed to create category')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between glass-card">
        <div>
          <h1 className="text-3xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">Expenses</h1>
          <p className="text-gray-400 text-sm">Track and manage your expenses</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Expense
        </button>
      </div>

      <div className="glass-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left p-4 font-medium text-gray-300 text-sm">Date</th>
                <th className="text-left p-4 font-medium text-gray-300 text-sm">Description</th>
                <th className="text-left p-4 font-medium text-gray-300 text-sm">Category</th>
                <th className="text-left p-4 font-medium text-gray-300 text-sm">Amount</th>
                <th className="text-left p-4 font-medium text-gray-300 text-sm">Payment</th>
                <th className="text-right p-4 font-medium text-gray-300 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <motion.tr
                  key={expense.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="p-4 text-gray-300 text-sm">{format(new Date(expense.date), 'MMM dd, yyyy')}</td>
                  <td className="p-4 text-gray-200">{expense.description}</td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-medium">
                      {expense.categoryName}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-red-400">${expense.amount.toFixed(2)}</td>
                  <td className="p-4 text-sm text-gray-400">{expense.paymentMethod}</td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openModal(expense)}
                        className="p-2 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 rounded-xl transition-all duration-300"
                      >
                        <Edit2 size={16} className="text-emerald-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-2 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 rounded-xl transition-all duration-300"
                      >
                        <Trash2 size={16} className="text-red-400" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {expenses.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-lg mb-2">No expenses yet</p>
              <p className="text-sm">Click "Add Expense" to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-6">
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Amount</label>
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
                <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  placeholder="What did you buy?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Payment Method</label>
                  <select
                    required
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="input-field"
                  >
                    <option value="CASH">Cash</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="DEBIT_CARD">Debit Card</option>
                    <option value="UPI">UPI</option>
                    <option value="NET_BANKING">Net Banking</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-400">Category</label>
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(true)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    + Add New
                  </button>
                </div>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Category</option>
                  {categories.filter(cat => cat.type === 'EXPENSE').map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Merchant (Optional)</label>
                <input
                  type="text"
                  value={formData.merchant}
                  onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
                  className="input-field"
                  placeholder="Store name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Additional notes"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-primary flex-1">
                  {editingExpense ? 'Update' : 'Add'} Expense
                </button>
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Category Creation Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-md"
          >
            <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-6">
              Create New Category
            </h2>

            <form onSubmit={handleCreateCategory} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Category Name</label>
                <input
                  type="text"
                  required
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Transportation"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                <input
                  type="text"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  className="input-field"
                  placeholder="Category description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Icon (Emoji)</label>
                  <input
                    type="text"
                    required
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                    className="input-field text-2xl"
                    placeholder="🚗"
                    maxLength="2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Color</label>
                  <input
                    type="color"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                    className="input-field h-12 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-primary flex-1">
                  Create Category
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryModal(false)
                    setNewCategory({ name: '', description: '', icon: '📦', color: '#9E9E9E' })
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
