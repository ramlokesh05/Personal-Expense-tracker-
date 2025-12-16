import { Outlet, Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { useState } from 'react'
import { 
  DashboardIcon, 
  ExpenseIcon, 
  AnalyticsIcon, 
  BudgetIcon, 
  SavingsIcon, 
  ReportsIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon
} from './Icons'

const menuItems = [
  { path: '/', icon: DashboardIcon, label: 'Dashboard' },
  { path: '/expenses', icon: ExpenseIcon, label: 'Expenses' },
  { path: '/analytics', icon: AnalyticsIcon, label: 'Analytics' },
  { path: '/budgets', icon: BudgetIcon, label: 'Budgets' },
  { path: '/savings', icon: SavingsIcon, label: 'Savings' },
  { path: '/reports', icon: ReportsIcon, label: 'Reports' },
]

export default function Layout() {
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="min-h-screen flex relative">
      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -300 }}
        animate={{ x: sidebarOpen ? 0 : -300 }}
        className={`fixed left-0 top-0 h-full backdrop-blur-2xl bg-black/40 border-r border-white/10 text-gray-200 shadow-2xl z-50 transition-all duration-500 ${
          sidebarOpen ? 'w-64' : 'w-0'
        }`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-heading font-medium bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
              Finance Pro
            </h1>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:text-blue-400 transition-colors"
            >
              <CloseIcon size={24} />
            </button>
          </div>
          
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-500 group relative overflow-hidden ${
                    isActive 
                      ? 'bg-white/10 border border-emerald-500/30 shadow-lg shadow-emerald-500/10' 
                      : 'hover:bg-white/5 border border-transparent hover:border-white/10'
                  }`}
                >
                  <div className={`transition-transform duration-500 ${
                    isActive ? 'scale-110' : 'group-hover:scale-110'
                  }`}>
                    <Icon size={20} className={isActive ? 'text-emerald-400' : 'text-gray-400 group-hover:text-emerald-400'} />
                  </div>
                  <span className={`font-medium text-sm ${
                    isActive ? 'text-gray-100' : 'text-gray-400 group-hover:text-gray-200'
                  }`}>{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-emerald-600/5 rounded-2xl -z-10"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4 glass-card p-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center font-semibold shadow-lg shadow-emerald-500/20 text-white">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-gray-100 text-sm">{user?.username}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-red-500/30 text-gray-300 hover:text-red-400 rounded-2xl transition-all duration-500 group"
          >
            <LogoutIcon size={18} className="group-hover:rotate-12 transition-transform duration-300" />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Top Bar */}
        <header className="backdrop-blur-2xl bg-black/30 border-b border-white/10 sticky top-0 z-40 shadow-lg">
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2.5 hover:bg-white/5 rounded-xl transition-all duration-500 group border border-transparent hover:border-white/10"
            >
              <MenuIcon size={22} className="text-gray-400 group-hover:text-gray-200 transition-colors" />
            </button>
            
            <div className="flex items-center gap-4">
              <div className="text-right glass-card px-4 py-2">
                <p className="text-xs text-gray-500">Welcome back,</p>
                <p className="font-medium text-gray-200 text-sm">{user?.username}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
