import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'
import { useAuthStore } from '../store/authStore'
import { analyticsAPI, predictionAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  TrendUpIcon, 
  TrendDownIcon, 
  DollarIcon, 
  CreditCardIcon, 
  SparklesIcon,
  AlertIcon
} from '../components/Icons'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

export default function Dashboard() {
  const { user } = useAuthStore()
  const [analytics, setAnalytics] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1

      const [analyticsRes, predictionRes] = await Promise.all([
        analyticsAPI.getMonthly(user.userId, year, month),
        predictionAPI.getSpendingPrediction(user.userId)
      ])

      setAnalytics(analyticsRes.data)
      setPrediction(predictionRes.data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-white animate-pulse">Loading dashboard...</div>
      </div>
    )
  }

  const pieData = {
    labels: Object.keys(analytics?.expensesByCategory || {}),
    datasets: [{
      data: Object.values(analytics?.expensesByCategory || {}),
      backgroundColor: [
        '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4'
      ],
      borderWidth: 0,
    }]
  }

  const barData = {
    labels: Object.keys(analytics?.dailyExpenses || {}).slice(0, 7),
    datasets: [{
      label: 'Daily Expenses',
      data: Object.values(analytics?.dailyExpenses || {}).slice(0, 7),
      backgroundColor: 'rgba(16, 185, 129, 0.8)',
      borderRadius: 8,
    }]
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#9ca3af',
          font: {
            family: 'Inter, sans-serif',
            size: 12
          }
        }
      }
    },
    scales: {
      y: {
        ticks: { color: '#6b7280', font: { size: 11 } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' }
      },
      x: {
        ticks: { color: '#6b7280', font: { size: 11 } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' }
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card">
        <h1 className="text-4xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent mb-2">Dashboard</h1>
        <p className="text-gray-400 font-body">Welcome back! Here's your financial overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="stat-card"
          style={{ 
            '--gradient-from': '#10b981', 
            '--gradient-to': '#059669',
            '--glow-color': '16, 185, 129'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium opacity-90">Total Expenses</span>
            <TrendDownIcon size={22} />
          </div>
          <div className="text-3xl font-bold mb-1">${analytics?.totalExpenses?.toFixed(2) || '0.00'}</div>
          <div className="text-xs opacity-75">This month</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="stat-card"
          style={{ 
            '--gradient-from': '#3b82f6', 
            '--gradient-to': '#2563eb',
            '--glow-color': '59, 130, 246'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium opacity-90">Net Balance</span>
            <DollarIcon size={22} />
          </div>
          <div className="text-3xl font-bold mb-1">${analytics?.netBalance?.toFixed(2) || '0.00'}</div>
          <div className="text-xs opacity-75">Income - Expenses</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="stat-card"
          style={{ 
            '--gradient-from': '#10b981', 
            '--gradient-to': '#047857',
            '--glow-color': '16, 185, 129'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium opacity-90">Transactions</span>
            <CreditCardIcon size={22} />
          </div>
          <div className="text-3xl font-bold mb-1">{analytics?.totalTransactions || 0}</div>
          <div className="text-xs opacity-75">This month</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="stat-card"
          style={{ 
            '--gradient-from': '#6366f1', 
            '--gradient-to': '#4f46e5',
            '--glow-color': '99, 102, 241'
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-90">Avg Daily</span>
            <TrendUpIcon size={24} />
          </div>
          <div className="text-3xl font-bold">${analytics?.averageDailyExpense?.toFixed(2) || '0.00'}</div>
          <div className="text-sm opacity-90 mt-1">Average per day</div>
        </motion.div>
      </div>

      {/* AI Prediction Card */}
      {prediction && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="gradient-card"
          style={{ 
            '--gradient-from': '#10b981', 
            '--gradient-to': '#059669',
            '--glow-color': '16, 185, 129'
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <SparklesIcon size={28} />
            <h2 className="text-2xl font-heading font-medium">AI Spending Prediction</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-lg opacity-90 mb-2">Predicted Next Month</p>
              <p className="text-4xl font-bold">${prediction.predictedMonthlyExpense}</p>
              <p className="text-sm opacity-80 mt-2">Confidence: {prediction.confidenceScore}%</p>
            </div>
            <div>
              <p className="text-lg opacity-90 mb-2">Recommendation</p>
              <p className="text-sm leading-relaxed">{prediction.recommendation}</p>
            </div>
          </div>
          {prediction.insights && (
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="font-semibold mb-2">Insights:</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                {Object.entries(prediction.insights).map(([key, value]) => (
                  <div key={key} className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/10">
                    <p className="opacity-80 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                    <p className="font-semibold">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card"
        >
          <h3 className="text-xl font-heading font-medium mb-6 text-gray-200">Expenses by Category</h3>
          {Object.keys(analytics?.expensesByCategory || {}).length > 0 ? (
            <Pie data={pieData} />
          ) : (
            <p className="text-gray-500 text-center py-8">No expense data available</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card"
        >
          <h3 className="text-xl font-heading font-medium mb-6 text-gray-200">Last 7 Days</h3>
          {Object.keys(analytics?.dailyExpenses || {}).length > 0 ? (
            <Bar data={barData} options={chartOptions} />
          ) : (
            <p className="text-gray-500 text-center py-8">No daily data available</p>
          )}
        </motion.div>
      </div>

      {/* Top Spending Category */}
      {analytics?.topSpendingCategory && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-card"
          style={{ 
            '--gradient-from': '#f59e0b', 
            '--gradient-to': '#d97706',
            '--glow-color': '245, 158, 11'
          }}
        >
          <div className="flex items-start gap-3">
            <AlertIcon size={24} className="mt-1" />
            <div>
              <h3 className="text-lg font-heading font-medium">Top Spending Category</h3>
              <p className="mt-1 opacity-90">
                Your highest expense category is <span className="font-bold">{analytics.topSpendingCategory}</span>.
                Consider reviewing your spending in this area to optimize your budget.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
