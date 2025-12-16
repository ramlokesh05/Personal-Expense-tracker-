import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, TrendingUp } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { savingsAPI } from '../services/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function Savings() {
  const { user } = useAuthStore()
  const [savings, setSavings] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [showContributeModal, setShowContributeModal] = useState(false)
  const [editingSaving, setEditingSaving] = useState(null)
  const [contributingSaving, setContributingSaving] = useState(null)
  const [contributeAmount, setContributeAmount] = useState('')
  const [formData, setFormData] = useState({
    goalName: '',
    targetAmount: '',
    currentAmount: '0',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    targetDate: '',
    monthlyContribution: '',
    autoContribute: false,
    status: 'IN_PROGRESS',
    description: '',
    icon: '🎯',
    color: '#10b981',
  })

  useEffect(() => {
    fetchSavings()
  }, [])

  const fetchSavings = async () => {
    try {
      const response = await savingsAPI.getAll()
      setSavings(response.data)
    } catch (error) {
      toast.error('Failed to load savings goals')
    }
  }

  const openModal = (saving = null) => {
    if (saving) {
      setEditingSaving(saving)
      setFormData({
        goalName: saving.goalName,
        targetAmount: saving.targetAmount,
        currentAmount: saving.currentAmount,
        startDate: saving.startDate,
        targetDate: saving.targetDate || '',
        monthlyContribution: saving.monthlyContribution || '',
        autoContribute: saving.autoContribute,
        status: saving.status,
        description: saving.description || '',
        icon: saving.icon || '🎯',
        color: saving.color || '#10b981',
      })
    }
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingSaving(null)
    setFormData({
      goalName: '',
      targetAmount: '',
      currentAmount: '0',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      targetDate: '',
      monthlyContribution: '',
      autoContribute: false,
      status: 'IN_PROGRESS',
      description: '',
      icon: '🎯',
      color: '#10b981',
    })
  }

  const openContributeModal = (saving) => {
    setContributingSaving(saving)
    setContributeAmount('')
    setShowContributeModal(true)
  }

  const closeContributeModal = () => {
    setShowContributeModal(false)
    setContributingSaving(null)
    setContributeAmount('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const savingData = {
      ...formData,
      targetAmount: parseFloat(formData.targetAmount),
      currentAmount: parseFloat(formData.currentAmount),
      monthlyContribution: formData.monthlyContribution ? parseFloat(formData.monthlyContribution) : null,
    }

    try {
      if (editingSaving) {
        await savingsAPI.update(editingSaving.id, savingData)
        toast.success('Savings goal updated successfully!')
      } else {
        await savingsAPI.create(savingData)
        toast.success('Savings goal created successfully!')
      }
      fetchSavings()
      closeModal()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save goal')
    }
  }

  const handleContribute = async (e) => {
    e.preventDefault()
    
    try {
      await savingsAPI.contribute(contributingSaving.id, parseFloat(contributeAmount))
      toast.success('Contribution added successfully!')
      fetchSavings()
      closeContributeModal()
    } catch (error) {
      toast.error('Failed to add contribution')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this savings goal?')) {
      try {
        await savingsAPI.delete(id)
        toast.success('Savings goal deleted successfully!')
        fetchSavings()
      } catch (error) {
        toast.error('Failed to delete savings goal')
      }
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30'
      case 'IN_PROGRESS': return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
      case 'PAUSED': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
      case 'CANCELLED': return 'text-red-400 bg-red-500/20 border-red-500/30'
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between glass-card">
        <div>
          <h1 className="text-3xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">Savings Goals</h1>
          <p className="text-gray-400 text-sm">Track and achieve your financial goals</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Goal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savings.map((saving) => (
          <motion.div
            key={saving.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{saving.icon}</span>
                <div>
                  <h3 className="font-medium text-lg text-gray-200">{saving.goalName}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(saving.status)}`}>
                    {saving.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openModal(saving)}
                  className="p-2 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 rounded-xl transition-all duration-300"
                >
                  <Edit2 size={16} className="text-emerald-400" />
                </button>
                <button
                  onClick={() => handleDelete(saving.id)}
                  className="p-2 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 rounded-xl transition-all duration-300"
                >
                  <Trash2 size={16} className="text-red-400" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Progress</span>
                  <span className="text-gray-200">${saving.currentAmount.toFixed(2)} / ${saving.targetAmount.toFixed(2)}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.min(saving.progress, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{saving.progress.toFixed(1)}% achieved</p>
              </div>

              {saving.description && (
                <p className="text-sm text-gray-400">{saving.description}</p>
              )}

              {saving.targetDate && (
                <div className="flex items-center justify-between text-sm pt-3 border-t border-white/10">
                  <span className="text-gray-400">Target Date</span>
                  <span className="text-gray-300">{format(new Date(saving.targetDate), 'MMM dd, yyyy')}</span>
                </div>
              )}

              {saving.monthlyContribution && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Monthly</span>
                  <span className="text-gray-300">${saving.monthlyContribution.toFixed(2)}</span>
                </div>
              )}

              {saving.status !== 'COMPLETED' && (
                <button
                  onClick={() => openContributeModal(saving)}
                  className="w-full mt-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-400 font-medium transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <TrendingUp size={18} />
                  Add Contribution
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {savings.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card text-center py-16"
        >
          <div className="text-6xl mb-4">🎯</div>
          <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-2">No Savings Goals Yet</h2>
          <p className="text-gray-400 mb-6">Create your first savings goal to start building your future</p>
          <button onClick={() => openModal()} className="btn-primary">
            Create Goal
          </button>
        </motion.div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-lg my-8 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-6">
              {editingSaving ? 'Edit Savings Goal' : 'Create New Savings Goal'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Goal Name</label>
                <input
                  type="text"
                  required
                  value={formData.goalName}
                  onChange={(e) => setFormData({ ...formData, goalName: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Emergency Fund, Vacation, New Car"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Target Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    className="input-field"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Current Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.currentAmount}
                    onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                    className="input-field"
                    placeholder="0.00"
                  />
                </div>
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
                  <label className="block text-sm font-medium text-gray-400 mb-2">Target Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.targetDate}
                    onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Monthly Contribution (Optional)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monthlyContribution}
                  onChange={(e) => setFormData({ ...formData, monthlyContribution: e.target.value })}
                  className="input-field"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="What are you saving for?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Icon</label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="input-field"
                    placeholder="🎯"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="PAUSED">Paused</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="autoContribute"
                  checked={formData.autoContribute}
                  onChange={(e) => setFormData({ ...formData, autoContribute: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 bg-white/5 border-white/10 rounded focus:ring-emerald-500"
                />
                <label htmlFor="autoContribute" className="text-sm text-gray-400">Enable automatic monthly contributions</label>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editingSaving ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Contribute Modal */}
      {showContributeModal && contributingSaving && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-md"
          >
            <h2 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-6">
              Add Contribution
            </h2>

            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{contributingSaving.icon}</span>
                <div>
                  <h3 className="font-medium text-lg text-gray-200">{contributingSaving.goalName}</h3>
                  <p className="text-sm text-gray-400">
                    ${contributingSaving.currentAmount.toFixed(2)} / ${contributingSaving.targetAmount.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleContribute} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Contribution Amount</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={contributeAmount}
                  onChange={(e) => setContributeAmount(e.target.value)}
                  className="input-field"
                  placeholder="0.00"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeContributeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Add Contribution
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
