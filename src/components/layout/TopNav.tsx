import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/utils'
import {
  Search,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
} from 'lucide-react'
import { mockAlerts } from '../../data/mockData'

export default function TopNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const unreadAlerts = mockAlerts.filter(a => !a.acknowledged).length

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-clinical-white border-b border-soft-grey flex items-center justify-between px-6 z-30">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
          <input
            type="text"
            placeholder="Search patients by ID, name, or bed..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg text-deep-charcoal placeholder:text-text-secondary focus:outline-none focus:border-neon-teal focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Date/Time */}
        <div className="text-right hidden lg:block">
          <p className="text-sm font-medium text-deep-charcoal">{currentTime}</p>
          <p className="text-xs text-text-secondary">{currentDate}</p>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-soft-grey transition-colors"
          >
            <Bell className="w-5 h-5 text-neutral-grey" />
            {unreadAlerts > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-critical-red text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadAlerts}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-modal border border-soft-grey overflow-hidden animate-fade-in">
              <div className="p-3 border-b border-soft-grey bg-soft-grey/30">
                <h3 className="font-semibold text-deep-charcoal">Notifications</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {mockAlerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      'p-3 border-b border-soft-grey/50 hover:bg-soft-grey/30 cursor-pointer transition-colors',
                      !alert.acknowledged && 'bg-critical-red/5'
                    )}
                    onClick={() => {
                      navigate(`/patient/${alert.patientId}`)
                      setShowNotifications(false)
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <div className={cn(
                        'w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                        alert.riskLevel === 'critical' && 'bg-critical-red',
                        alert.riskLevel === 'high' && 'bg-warning-orange',
                        alert.riskLevel === 'moderate' && 'bg-yellow-400'
                      )} />
                      <div>
                        <p className="text-sm font-medium text-deep-charcoal">
                          {alert.patientName} - {alert.bed}
                        </p>
                        <p className="text-xs text-text-secondary mt-0.5">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-soft-grey">
                <button
                  onClick={() => {
                    navigate('/patients')
                    setShowNotifications(false)
                  }}
                  className="w-full py-2 text-sm text-neon-teal hover:bg-neon-teal/10 rounded transition-colors"
                >
                  View All Alerts
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-soft-grey transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-neon-teal flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-deep-charcoal hidden md:block">
              {user?.name || 'User'}
            </span>
            <ChevronDown className="w-4 h-4 text-text-secondary" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-modal border border-soft-grey overflow-hidden animate-fade-in">
              <div className="p-3 border-b border-soft-grey">
                <p className="text-sm font-medium text-deep-charcoal">{user?.name}</p>
                <p className="text-xs text-text-secondary">{user?.email}</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => {
                    navigate('/settings')
                    setShowUserMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-grey hover:bg-soft-grey transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-critical-red hover:bg-critical-red/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
