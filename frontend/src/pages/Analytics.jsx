import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend } from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import { useAuthStore } from '../store/authStore'
import { analyticsAPI } from '../services/api'
import toast from 'react-hot-toast'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend)

export default function Analytics() {
  const { user } = useAuthStore()
  const [analytics, setAnalytics] = useState(null)
  const [yearlyData, setYearlyData] = useState(null)
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)

  useEffect(() => {
    fetchAnalytics()
  }, [year, month])

  const fetchAnalytics = async () => {
    try {
      const [monthlyRes, yearlyRes] = await Promise.all([
        analyticsAPI.getMonthly(user.userId, year, month),
        analyticsAPI.getYearly(user.userId, year)
      ])
      setAnalytics(monthlyRes.data)
      setYearlyData(yearlyRes.data)
    } catch (error) {
      toast.error('Failed to load analytics')
    }
  }

  const categoryChartData = {
    labels: Object.keys(analytics?.expensesByCategory || {}),
    datasets: [{
      label: 'Expenses by Category',
      data: Object.values(analytics?.expensesByCategory || {}),
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 1,
    }]
  }

  const yearlyChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [{
      label: 'Monthly Expenses',
      data: Object.values(yearlyData?.monthlyExpenses || {}),
      borderColor: 'rgb(147, 51, 234)',
      backgroundColor: 'rgba(147, 51, 234, 0.1)',
      tension: 0.4,
      fill: true,
    }]
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Detailed insights into your spending patterns</p>
        </div>

        <div className="flex gap-3">
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="input-field w-auto"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2024, i).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="input-field w-auto"
          >
            {Array.from({ length: 5 }, (_, i) => (
              <option key={2020 + i} value={2020 + i}>
                {2020 + i}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white"
        >
          <h3 className="text-lg opacity-90 mb-2">Total Expenses</h3>
          <p className="text-4xl font-bold">${analytics?.totalExpenses?.toFixed(2) || '0.00'}</p>
          <p className="text-sm opacity-80 mt-2">This month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white"
        >
          <h3 className="text-lg opacity-90 mb-2">Average Daily</h3>
          <p className="text-4xl font-bold">${analytics?.averageDailyExpense?.toFixed(2) || '0.00'}</p>
          <p className="text-sm opacity-80 mt-2">Per day spending</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card bg-gradient-to-br from-pink-500 to-pink-600 text-white"
        >
          <h3 className="text-lg opacity-90 mb-2">Transactions</h3>
          <p className="text-4xl font-bold">{analytics?.totalTransactions || 0}</p>
          <p className="text-sm opacity-80 mt-2">Total count</p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <h3 className="text-xl font-bold mb-4">Expenses by Category</h3>
          <Bar data={categoryChartData} options={{ responsive: true }} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <h3 className="text-xl font-bold mb-4">Yearly Trend</h3>
          <Line data={yearlyChartData} options={{ responsive: true }} />
        </motion.div>
      </div>

      {/* Budget Status */}
      {analytics?.budgetStatuses && Object.keys(analytics.budgetStatuses).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h3 className="text-xl font-bold mb-4">Budget Status</h3>
          <div className="space-y-4">
            {Object.entries(analytics.budgetStatuses).map(([category, status]) => (
              <div key={category} className="border-b pb-4 last:border-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{category}</span>
                  <span className="text-sm text-gray-600">
                    ${status.spent.toFixed(2)} / ${status.budgeted.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      status.percentage > 90 ? 'bg-red-500' :
                      status.percentage > 70 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(status.percentage, 100)}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {status.percentage.toFixed(1)}% used • ${status.remaining.toFixed(2)} remaining
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Top Spending */}
      {analytics?.topSpendingCategory && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-amber-50 border-l-4 border-amber-500"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-2">💡 Insight</h3>
          <p className="text-gray-700">
            Your top spending category is <strong className="text-amber-700">{analytics.topSpendingCategory}</strong>.
            This represents your largest expense area for the selected period.
          </p>
        </motion.div>
      )}
    </div>
  )
}
