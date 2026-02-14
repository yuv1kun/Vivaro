import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '../../lib/utils'
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Activity,
  Settings,
  FileText,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
} from 'lucide-react'

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/patients', icon: Users, label: 'Patient List' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics & Reports' },
  { path: '/model-performance', icon: Activity, label: 'Model Performance' },
  { path: '/settings', icon: Settings, label: 'Settings' },
  { path: '/documentation', icon: FileText, label: 'Documentation' },
]

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const location = useLocation()

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-deep-charcoal text-white flex flex-col transition-all duration-300 z-40',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-neutral-grey/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-teal to-soft-teal flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-lg font-bold text-white">Vivaro</h1>
              <p className="text-xs text-soft-teal">ICU Digital Twin</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 overflow-y-auto">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                    'hover:bg-neon-teal/20',
                    isActive
                      ? 'bg-neon-teal text-white'
                      : 'text-soft-grey hover:text-white'
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="text-sm font-medium">{item.label}</span>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* System Status */}
      <div className="p-4 border-t border-neutral-grey/30">
        <div className={cn(
          'flex items-center gap-2',
          isCollapsed ? 'justify-center' : ''
        )}>
          <div className="relative">
            <CheckCircle className="w-4 h-4 text-success-green" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-success-green rounded-full animate-pulse" />
          </div>
          {!isCollapsed && (
            <span className="text-xs text-soft-grey">All Systems Operational</span>
          )}
        </div>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-neon-teal rounded-full flex items-center justify-center text-white hover:bg-soft-teal transition-colors"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>
    </aside>
  )
}
