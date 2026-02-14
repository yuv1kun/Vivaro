import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button } from '../components/ui'
import { MainLayout } from '../components/layout'
import { useAuth } from '../context/AuthContext'
import {
  User,
  Bell,
  Palette,
  Shield,
  Save,
  Camera,
  Brain,
  Database,
  Cpu,
} from 'lucide-react'
import { getModelInfo } from '../lib/clinicalMLModel'
import { MODEL_METRICS } from '../lib/mlService'

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'display' | 'system'>('profile')
  
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: true,
    smsAlerts: false,
    riskThreshold: 40,
  })

  const [display, setDisplay] = useState({
    theme: 'light',
    timeFormat: '24h',
    units: 'metric',
    layout: 'expanded',
  })

  const tabs = [
    { id: 'profile', label: 'User Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'display', label: 'Display Settings', icon: Palette },
    { id: 'system', label: 'System Config', icon: Shield },
  ] as const

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-deep-charcoal">Settings</h1>
          <p className="text-text-secondary mt-1">
            Manage your account and application preferences
          </p>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-12 md:col-span-3">
            <Card padding="sm">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-neon-teal text-white'
                        : 'text-neutral-grey hover:bg-soft-grey'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>
            </Card>
          </div>

          {/* Content */}
          <div className="col-span-12 md:col-span-9">
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <CardTitle>User Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-neon-teal flex items-center justify-center">
                        <User className="w-12 h-12 text-white" />
                      </div>
                      <button className="absolute bottom-0 right-0 w-8 h-8 bg-deep-charcoal rounded-full flex items-center justify-center text-white hover:bg-neutral-grey transition-colors">
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-deep-charcoal">{user?.name}</h3>
                      <p className="text-text-secondary">{user?.role}</p>
                    </div>
                  </div>

                  {/* Form */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        defaultValue={user?.name}
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        defaultValue={user?.email}
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Role
                      </label>
                      <input
                        type="text"
                        defaultValue={user?.role}
                        disabled
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg text-text-secondary cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Department
                      </label>
                      <input
                        type="text"
                        defaultValue="Intensive Care Unit"
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-soft-grey">
                    <Button variant="outline">
                      Change Password
                    </Button>
                  </div>

                  <div className="flex justify-end">
                    <Button>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-soft-grey/30 rounded-lg">
                      <div>
                        <p className="font-medium text-deep-charcoal">Email Alerts</p>
                        <p className="text-sm text-text-secondary">Receive email notifications for critical patients</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.emailAlerts}
                          onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-soft-grey peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-neon-teal rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-teal"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-soft-grey/30 rounded-lg">
                      <div>
                        <p className="font-medium text-deep-charcoal">Push Notifications</p>
                        <p className="text-sm text-text-secondary">Browser push notifications</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.pushNotifications}
                          onChange={(e) => setNotifications({ ...notifications, pushNotifications: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-soft-grey peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-neon-teal rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-teal"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-soft-grey/30 rounded-lg">
                      <div>
                        <p className="font-medium text-deep-charcoal">SMS Alerts</p>
                        <p className="text-sm text-text-secondary">Text message alerts (if enabled)</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.smsAlerts}
                          onChange={(e) => setNotifications({ ...notifications, smsAlerts: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-soft-grey peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-neon-teal rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-teal"></div>
                      </label>
                    </div>
                  </div>

                  <div className="p-4 bg-soft-grey/30 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-deep-charcoal">Risk Threshold</p>
                        <p className="text-sm text-text-secondary">Notify when risk exceeds this value</p>
                      </div>
                      <span className="text-lg font-bold text-neon-teal">{notifications.riskThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="80"
                      value={notifications.riskThreshold}
                      onChange={(e) => setNotifications({ ...notifications, riskThreshold: parseInt(e.target.value) })}
                      className="w-full accent-neon-teal"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button>
                      <Save className="w-4 h-4 mr-2" />
                      Save Preferences
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'display' && (
              <Card>
                <CardHeader>
                  <CardTitle>Display Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Theme
                      </label>
                      <select
                        value={display.theme}
                        onChange={(e) => setDisplay({ ...display, theme: e.target.value })}
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="auto">Auto (System)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Time Format
                      </label>
                      <select
                        value={display.timeFormat}
                        onChange={(e) => setDisplay({ ...display, timeFormat: e.target.value })}
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      >
                        <option value="12h">12 Hour</option>
                        <option value="24h">24 Hour</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Units
                      </label>
                      <select
                        value={display.units}
                        onChange={(e) => setDisplay({ ...display, units: e.target.value })}
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      >
                        <option value="metric">Metric</option>
                        <option value="imperial">Imperial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Dashboard Layout
                      </label>
                      <select
                        value={display.layout}
                        onChange={(e) => setDisplay({ ...display, layout: e.target.value })}
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                      >
                        <option value="compact">Compact</option>
                        <option value="expanded">Expanded</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button>
                      <Save className="w-4 h-4 mr-2" />
                      Save Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'system' && (
              <Card>
                <CardHeader>
                  <CardTitle>System Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* ML Model Info */}
                  <div className="p-4 bg-neon-teal/10 border border-neon-teal/30 rounded-lg">
                    <h4 className="font-semibold text-deep-charcoal mb-3 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-neon-teal" />
                      Active ML Model
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-text-secondary">Model Name</p>
                        <p className="font-medium">{getModelInfo().name}</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">Architecture</p>
                        <p className="font-medium">{getModelInfo().architecture}</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">Framework</p>
                        <p className="font-medium">{getModelInfo().framework}</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">Input Features</p>
                        <p className="font-medium">{getModelInfo().features.length} clinical features</p>
                      </div>
                    </div>
                  </div>

                  {/* Model Performance */}
                  <div className="p-4 bg-soft-grey/30 rounded-lg">
                    <h4 className="font-semibold text-deep-charcoal mb-3 flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-info-blue" />
                      Model Performance Metrics
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-text-secondary">Sepsis AUROC</p>
                        <p className="font-bold text-success-green">{MODEL_METRICS.sepsis.auroc}</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">ADHF AUROC</p>
                        <p className="font-bold text-success-green">{MODEL_METRICS.adhf.auroc}</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">Sepsis Sensitivity</p>
                        <p className="font-medium">{(MODEL_METRICS.sepsis.sensitivity * 100).toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">ADHF Sensitivity</p>
                        <p className="font-medium">{(MODEL_METRICS.adhf.sensitivity * 100).toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Training Data */}
                  <div className="p-4 bg-soft-grey/30 rounded-lg">
                    <h4 className="font-semibold text-deep-charcoal mb-3 flex items-center gap-2">
                      <Database className="w-5 h-5 text-chart-purple" />
                      Training Data
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-text-secondary">Sepsis Dataset</p>
                        <p className="font-medium">{MODEL_METRICS.sepsis.trainingDataset} (n={MODEL_METRICS.sepsis.nPatients.toLocaleString()})</p>
                      </div>
                      <div>
                        <p className="text-text-secondary">ADHF Dataset</p>
                        <p className="font-medium">{MODEL_METRICS.adhf.trainingDataset} (n={MODEL_METRICS.adhf.nPatients.toLocaleString()})</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-warning-orange/10 border border-warning-orange/30 rounded-lg">
                    <p className="text-sm text-warning-orange">
                      Advanced settings below are only available to administrators.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Model Update Frequency
                      </label>
                      <select
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                        disabled
                      >
                        <option>Every 24 hours</option>
                        <option>Every 12 hours</option>
                        <option>Every 6 hours</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        Data Retention Policy
                      </label>
                      <select
                        className="w-full px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                        disabled
                      >
                        <option>90 days</option>
                        <option>180 days</option>
                        <option>1 year</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                        API Key
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value="••••••••••••••••"
                          disabled
                          className="flex-1 px-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg text-text-secondary cursor-not-allowed"
                        />
                        <Button variant="outline" disabled>
                          Regenerate
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
