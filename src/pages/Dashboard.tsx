import { useNavigate } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../components/ui'
import { MainLayout } from '../components/layout'
import { useDashboardStats } from '../hooks/useDatabase'
import { getRelativeTime, getRiskLevel } from '../lib/utils'
import {
  AlertTriangle,
  Heart,
  Wind,
  Droplets,
  Users,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Thermometer,
  Loader2,
  Brain,
  Cpu,
} from 'lucide-react'
import { getModelInfo } from '../lib/clinicalMLModel'
import type { RiskLevel } from '../types'

const riskBadgeVariant: Record<RiskLevel, 'critical' | 'high' | 'moderate' | 'low'> = {
  critical: 'critical',
  high: 'high',
  moderate: 'moderate',
  low: 'low',
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { stats, patients, alerts, loading } = useDashboardStats()
  const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged)

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-neon-teal animate-spin mx-auto mb-4" />
            <p className="text-text-secondary">Loading dashboard data...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-deep-charcoal">Dashboard</h1>
            <p className="text-text-secondary mt-1">
              Real-time ICU patient monitoring and risk assessment
            </p>
          </div>
          <Button onClick={() => navigate('/patients')}>
            View All Patients
          </Button>
        </div>

        {/* Critical Alerts Section */}
        {unacknowledgedAlerts.length > 0 && (
          <Card className="border-2 border-critical-red/30 bg-critical-red/5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-critical-red" />
                <CardTitle className="text-critical-red">
                  Critical Alerts ({unacknowledgedAlerts.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-soft-grey">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Patient ID</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Name</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Bed</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Condition</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Risk Level</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Time</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unacknowledgedAlerts.map((alert) => (
                      <tr key={alert.id} className="border-b border-soft-grey/50 hover:bg-critical-red/5 transition-colors">
                        <td className="py-3 px-4 font-mono text-sm">{alert.patientId}</td>
                        <td className="py-3 px-4 font-medium">{alert.patientName}</td>
                        <td className="py-3 px-4">{alert.bed}</td>
                        <td className="py-3 px-4">
                          <Badge variant={alert.condition === 'sepsis' ? 'sepsis' : 'adhf'} size="sm">
                            {alert.condition === 'sepsis' ? 'Sepsis' : 'ADHF'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={riskBadgeVariant[alert.riskLevel]} pulse>
                            {alert.riskLevel.charAt(0).toUpperCase() + alert.riskLevel.slice(1)}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {getRelativeTime(alert.timestamp)}
                        </td>
                        <td className="py-3 px-4">
                          <Button
                            size="sm"
                            onClick={() => navigate(`/patient/${alert.patientId}`)}
                          >
                            View Patient
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Patient Overview Cards */}
        <div>
          <h2 className="text-xl font-semibold text-deep-charcoal mb-4">Active Patients</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {patients.map((patient) => {
              const vitals = patient.vitals
              const risk = patient.riskPrediction
              const riskValue = risk?.horizon6h || 0
              const riskLevel = getRiskLevel(riskValue * 100)

              return (
                <Card key={patient.id} className="hover:shadow-card-hover transition-shadow">
                  {/* Risk Status Bar */}
                  <div className={`h-1.5 rounded-t-lg ${
                    riskLevel === 'critical' ? 'bg-critical-red' :
                    riskLevel === 'high' ? 'bg-warning-orange' :
                    riskLevel === 'moderate' ? 'bg-yellow-400' :
                    'bg-success-green'
                  }`} />
                  
                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-deep-charcoal">{patient.name}</h3>
                        <p className="text-sm text-text-secondary">
                          {patient.bed} • {patient.age}y {patient.sex}
                        </p>
                      </div>
                      <Badge variant={patient.condition === 'sepsis' ? 'sepsis' : 'adhf'}>
                        {patient.condition === 'sepsis' ? 'Sepsis' : 'ADHF'}
                      </Badge>
                    </div>

                    {/* Risk Metrics */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center p-2 bg-soft-grey/50 rounded-lg">
                        <p className="text-xs text-text-secondary mb-1">6h Risk</p>
                        <p className={`text-lg font-bold ${
                          (riskValue * 100) >= 40 ? 'text-critical-red' :
                          (riskValue * 100) >= 20 ? 'text-warning-orange' :
                          'text-success-green'
                        }`}>
                          {Math.round(riskValue * 100)}%
                        </p>
                        <div className="flex items-center justify-center gap-0.5 text-xs text-warning-orange">
                          <ArrowUpRight className="w-3 h-3" />
                          <span>+8%</span>
                        </div>
                      </div>
                      <div className="text-center p-2 bg-soft-grey/50 rounded-lg">
                        <p className="text-xs text-text-secondary mb-1">24h Risk</p>
                        <p className={`text-lg font-bold ${
                          ((risk?.horizon24h || 0) * 100) >= 40 ? 'text-critical-red' :
                          ((risk?.horizon24h || 0) * 100) >= 20 ? 'text-warning-orange' :
                          'text-success-green'
                        }`}>
                          {Math.round((risk?.horizon24h || 0) * 100)}%
                        </p>
                        <div className="flex items-center justify-center gap-0.5 text-xs text-success-green">
                          <ArrowDownRight className="w-3 h-3" />
                          <span>-3%</span>
                        </div>
                      </div>
                      <div className="text-center p-2 bg-soft-grey/50 rounded-lg">
                        <p className="text-xs text-text-secondary mb-1">Updated</p>
                        <p className="text-sm font-medium text-deep-charcoal">
                          {getRelativeTime(patient.lastUpdate)}
                        </p>
                      </div>
                    </div>

                    {/* Vital Signs */}
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      <div className="flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-chart-heart" />
                        <span className="text-sm font-medium">{vitals?.heartRate || '--'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Wind className="w-4 h-4 text-chart-respiratory" />
                        <span className="text-sm font-medium">{vitals?.respiratoryRate || '--'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Droplets className="w-4 h-4 text-info-blue" />
                        <span className="text-sm font-medium">{vitals?.map || '--'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Thermometer className="w-4 h-4 text-chart-labs" />
                        <span className="text-sm font-medium">{vitals?.temperature || '--'}°</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={() => navigate(`/patient/${patient.id}`)}
                      >
                        Open Digital Twin
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/patient/${patient.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* System Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-neon-teal/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-neon-teal" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Total Active Patients</p>
                <p className="text-2xl font-bold text-deep-charcoal">{stats.totalPatients}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-critical-red/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-critical-red" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Critical Patients</p>
                <p className="text-2xl font-bold text-critical-red">{stats.criticalPatients}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning-orange/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-warning-orange" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">High-Risk Patients</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold text-warning-orange">{stats.highRiskPatients}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-info-blue/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-info-blue" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Active Alerts</p>
                <p className="text-2xl font-bold text-deep-charcoal">{stats.activeAlerts}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ML Model Info */}
        <Card className="border-l-4 border-l-neon-teal">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-neon-teal/10 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-neon-teal" />
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Active ML Model</p>
                  <p className="font-semibold text-deep-charcoal">{getModelInfo().name}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-neutral-grey" />
                  <span className="text-sm text-text-secondary">{getModelInfo().architecture}</span>
                </div>
                <div className="text-sm">
                  <span className="text-text-secondary">AUROC: </span>
                  <span className="font-semibold text-success-green">0.865</span>
                </div>
                <div className="text-sm">
                  <span className="text-text-secondary">Framework: </span>
                  <span className="font-medium">{getModelInfo().framework}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
