import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, FileSpreadsheet } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { reportAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Reports() {
  const { user } = useAuthStore()
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [loading, setLoading] = useState(false)

  const downloadReport = async (type) => {
    setLoading(true)
    try {
      const response = type === 'pdf' 
        ? await reportAPI.downloadPDF(user.userId, year, month)
        : await reportAPI.downloadExcel(user.userId, year, month)

      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `expense_report_${year}_${month}.${type === 'pdf' ? 'pdf' : 'xlsx'}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success(`${type.toUpperCase()} report downloaded!`)
    } catch (error) {
      toast.error('Failed to generate report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600">Download detailed expense reports</p>
      </div>

      <div className="card max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">Generate Report</h2>

        <div className="space-y-6">
          {/* Date Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
              <select
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                className="input-field"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="input-field"
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <option key={2020 + i} value={2020 + i}>
                    {2020 + i}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Report Type Cards */}
          <div className="grid md:grid-cols-2 gap-4 pt-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => downloadReport('pdf')}
              disabled={loading}
              className="p-6 border-2 border-red-200 rounded-xl hover:border-red-500 hover:shadow-lg transition-all bg-gradient-to-br from-red-50 to-white group"
            >
              <FileText className="w-16 h-16 mx-auto mb-4 text-red-600 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">PDF Report</h3>
              <p className="text-sm text-gray-600 mb-4">
                Comprehensive report with charts and detailed breakdown
              </p>
              <div className="flex items-center justify-center gap-2 text-red-600 font-semibold">
                <Download size={20} />
                <span>Download PDF</span>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => downloadReport('excel')}
              disabled={loading}
              className="p-6 border-2 border-green-200 rounded-xl hover:border-green-500 hover:shadow-lg transition-all bg-gradient-to-br from-green-50 to-white group"
            >
              <FileSpreadsheet className="w-16 h-16 mx-auto mb-4 text-green-600 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Excel Report</h3>
              <p className="text-sm text-gray-600 mb-4">
                Detailed spreadsheet with multiple sheets and analytics
              </p>
              <div className="flex items-center justify-center gap-2 text-green-600 font-semibold">
                <Download size={20} />
                <span>Download Excel</span>
              </div>
            </motion.button>
          </div>

          {loading && (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 mt-2">Generating report...</p>
            </div>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card bg-blue-50 border-l-4 border-blue-500"
        >
          <h3 className="font-bold text-lg text-gray-900 mb-2">📊 What's Included</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Monthly expense summary</li>
            <li>• Category-wise breakdown</li>
            <li>• Detailed transaction list</li>
            <li>• Budget analysis</li>
            <li>• Trend charts and graphs</li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card bg-purple-50 border-l-4 border-purple-500"
        >
          <h3 className="font-bold text-lg text-gray-900 mb-2">💡 Pro Tips</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Download monthly reports for tax records</li>
            <li>• Excel format for custom analysis</li>
            <li>• PDF format for sharing</li>
            <li>• Generate end-of-year summaries</li>
            <li>• Compare month-over-month trends</li>
          </ul>
        </motion.div>
      </div>
    </div>
  )
}
