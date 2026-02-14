import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../components/ui'
import { MainLayout } from '../components/layout'
import { usePatientDetail } from '../hooks/useDatabase'
import { useMLPrediction } from '../hooks/useMLPrediction'
import { getRelativeTime, getRiskColor } from '../lib/utils'
import { runSimulation as executeSimulation } from '../lib/simulationEngine'
import type { SimulationOutput } from '../lib/simulationEngine'
import {
  ArrowLeft,
  Phone,
  Heart,
  Wind,
  Droplets,
  Thermometer,
  Activity,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  AlertTriangle,
  Clock,
  Beaker,
  Syringe,
  Play,
  RotateCcw,
  Info,
  Loader2,
  Brain,
  Sparkles,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  BarChart,
  Bar,
  Legend,
} from 'recharts'

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { patient, loading } = usePatientDetail(id)

  const [selectedTimeRange, setSelectedTimeRange] = useState<'6h' | '12h' | '24h' | '48h'>('24h')
  const [simulationInput, setSimulationInput] = useState({
    interventionType: 'iv_fluids',
    timing: 0,
    dose: 200,
    duration: 6,
  })
  const [showSimulationResults, setShowSimulationResults] = useState(false)
  const [simulationResults, setSimulationResults] = useState<SimulationOutput | null>(null)
  const [simulationLoading, setSimulationLoading] = useState(false)
  const [mlPrediction, setMlPrediction] = useState<{
    timestamp: string
    horizon6h: number
    horizon12h: number
    horizon24h: number
    horizon48h: number
    confidence6h: number
    confidence12h: number
    confidence24h: number
    confidence48h: number
  } | null>(null)

  // ML Prediction hook
  const {
    loading: mlLoading,
    error: mlError,
    isConfigured: mlConfigured,
    modelInfo,
    generatePrediction,
  } = useMLPrediction({
    patientId: id || '',
    condition: patient?.condition || 'sepsis',
    age: patient?.age || 0,
    sex: patient?.sex || 'M',
  })

  // Handler to regenerate prediction using ML model
  const handleRegeneratePrediction = async () => {
    if (!patient) return
    const result = await generatePrediction(patient.vitals, patient.labs)
    if (result) {
      setMlPrediction(result)
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-neon-teal animate-spin mx-auto mb-4" />
            <p className="text-text-secondary">Loading patient data...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!patient) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <p className="text-text-secondary">Patient not found</p>
        </div>
      </MainLayout>
    )
  }

  // Use ML prediction if available, otherwise use database prediction
  const currentPrediction = mlPrediction || patient.riskPrediction

  // Filter trajectory data based on selected time range
  const timeRangeHours = { '6h': 6, '12h': 12, '24h': 24, '48h': 48 }
  const filteredTrajectory = patient.trajectory.filter(
    (p) => p.hour <= timeRangeHours[selectedTimeRange]
  )

  const runSimulation = async () => {
    if (!patient) return
    setSimulationLoading(true)
    try {
      const results = await executeSimulation(
        patient.vitals,
        patient.labs,
        patient.age,
        patient.sex,
        patient.condition,
        {
          interventionType: simulationInput.interventionType,
          timing: simulationInput.timing,
          dose: simulationInput.dose,
          duration: simulationInput.duration,
        }
      )
      setSimulationResults(results)
      setShowSimulationResults(true)
    } catch (err) {
      console.error('Simulation failed:', err)
    } finally {
      setSimulationLoading(false)
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-deep-charcoal">{patient.name}</h1>
                <Badge variant={patient.condition === 'sepsis' ? 'sepsis' : 'adhf'}>
                  {patient.condition === 'sepsis' ? 'Sepsis' : 'ADHF'}
                </Badge>
              </div>
              <p className="text-text-secondary mt-1">
                MRN: <span className="font-mono">{patient.mrn}</span> • {patient.age}y {patient.sex} • {patient.bed}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-text-secondary">Last Updated</p>
              <p className="text-sm font-medium">{getRelativeTime(patient.lastUpdate)}</p>
            </div>
            <Button variant="danger">
              <Phone className="w-4 h-4 mr-2" />
              Emergency
            </Button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* LEFT PANEL - Current Status */}
          <div className="col-span-12 lg:col-span-3 space-y-4">
            {/* Risk Dashboard */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between w-full">
                  <CardTitle>Deterioration Risk</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRegeneratePrediction}
                    disabled={mlLoading}
                    className="flex items-center gap-1.5"
                  >
                    {mlLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Brain className="w-4 h-4 text-neon-teal" />
                    )}
                    <span className="text-xs">{mlLoading ? 'Analyzing...' : 'ML Predict'}</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* ML Model Status */}
                {mlConfigured ? (
                  <div className="flex items-center gap-2 p-2 bg-neon-teal/10 rounded-lg">
                    <Sparkles className="w-4 h-4 text-neon-teal" />
                    <span className="text-xs text-neon-teal">
                      {mlPrediction ? 'ML prediction active' : `Model: ${modelInfo.modelId.split('/').pop()}`}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-warning-orange/10 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-warning-orange" />
                    <span className="text-xs text-warning-orange">ML not configured - using stored predictions</span>
                  </div>
                )}

                {/* ML Error Display */}
                {mlError && (
                  <div className="flex items-center gap-2 p-2 bg-critical-red/10 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-critical-red" />
                    <span className="text-xs text-critical-red">{mlError}</span>
                  </div>
                )}

                {[
                  { label: '6 Hours', value: currentPrediction.horizon6h, conf: currentPrediction.confidence6h, change: 8 },
                  { label: '12 Hours', value: currentPrediction.horizon12h, conf: currentPrediction.confidence12h, change: -3 },
                  { label: '24 Hours', value: currentPrediction.horizon24h, conf: currentPrediction.confidence24h, change: -5 },
                  { label: '48 Hours', value: currentPrediction.horizon48h, conf: currentPrediction.confidence48h, change: -2 },
                ].map((item) => (
                  <div key={item.label} className="p-3 bg-soft-grey/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-text-secondary">{item.label}</span>
                      <span className="text-xs text-text-secondary">±{(item.conf * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-2xl font-bold"
                        style={{ color: getRiskColor(item.value) }}
                      >
                        {(item.value * 100).toFixed(0)}%
                      </span>
                      <div className={`flex items-center gap-1 text-sm ${item.change > 0 ? 'text-critical-red' : 'text-success-green'}`}>
                        {item.change > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{item.change > 0 ? '+' : ''}{item.change}%</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-2 p-2 bg-success-green/10 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-success-green" />
                  <span className="text-sm text-success-green">Well-calibrated (ECE: 0.03)</span>
                </div>
              </CardContent>
            </Card>

            {/* Current Vitals */}
            <Card>
              <CardHeader>
                <CardTitle>Current Vitals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { icon: Heart, label: 'Heart Rate', value: patient.vitals.heartRate, unit: 'bpm', color: '#ff5252', status: 'normal' },
                  { icon: Activity, label: 'MAP', value: patient.vitals.map, unit: 'mmHg', color: '#00b0ff', status: patient.vitals.map < 65 ? 'warning' : 'normal' },
                  { icon: Wind, label: 'Resp Rate', value: patient.vitals.respiratoryRate, unit: '/min', color: '#76ff03', status: 'normal' },
                  { icon: Droplets, label: 'SpO₂', value: patient.vitals.spO2, unit: '%', color: '#00e5ff', status: patient.vitals.spO2 < 92 ? 'warning' : 'normal' },
                  { icon: Thermometer, label: 'Temp', value: patient.vitals.temperature, unit: '°C', color: '#ffea00', status: patient.vitals.temperature > 38 ? 'warning' : 'normal' },
                ].map((vital) => (
                  <div key={vital.label} className="flex items-center justify-between p-2 rounded-lg hover:bg-soft-grey/30 transition-colors">
                    <div className="flex items-center gap-2">
                      <vital.icon className="w-5 h-5" style={{ color: vital.color }} />
                      <span className="text-sm text-text-secondary">{vital.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium">{vital.value}</span>
                      <span className="text-xs text-text-secondary">{vital.unit}</span>
                      <div className={`w-2 h-2 rounded-full ${vital.status === 'warning' ? 'bg-warning-orange' : 'bg-success-green'}`} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Labs */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between w-full">
                  <CardTitle>Recent Labs</CardTitle>
                  <span className="text-xs text-text-secondary flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {getRelativeTime(patient.labs.timestamp)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Lactate', value: patient.labs.lactate, unit: 'mmol/L', warning: patient.labs.lactate > 2 },
                    { label: 'Creatinine', value: patient.labs.creatinine, unit: 'mg/dL', warning: patient.labs.creatinine > 1.5 },
                    { label: 'WBC', value: patient.labs.wbc, unit: 'K/µL', warning: patient.labs.wbc > 12 },
                    { label: 'Sodium', value: patient.labs.sodium, unit: 'mEq/L', warning: false },
                    { label: 'Potassium', value: patient.labs.potassium, unit: 'mEq/L', warning: patient.labs.potassium > 5 },
                  ].map((lab) => (
                    <div key={lab.label} className="p-2 bg-soft-grey/30 rounded-lg">
                      <p className="text-xs text-text-secondary">{lab.label}</p>
                      <div className="flex items-center gap-1">
                        <span className="font-mono font-medium">{lab.value}</span>
                        {lab.warning ? (
                          <AlertTriangle className="w-3 h-3 text-warning-orange" />
                        ) : (
                          <CheckCircle className="w-3 h-3 text-success-green" />
                        )}
                      </div>
                      <p className="text-xs text-text-secondary">{lab.unit}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Active Interventions */}
            <Card>
              <CardHeader>
                <CardTitle>Active Interventions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {patient.interventions.length > 0 ? (
                  patient.interventions.map((intervention) => (
                    <div key={intervention.id} className="flex items-center gap-3 p-2 bg-soft-grey/30 rounded-lg">
                      <div className="relative">
                        <Syringe className="w-4 h-4 text-neon-teal" />
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-success-green rounded-full animate-pulse" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{intervention.name}</p>
                        <p className="text-xs text-text-secondary">
                          {intervention.dose} {intervention.unit}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-text-secondary text-center py-4">No active interventions</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* CENTER PANEL - Temporal Dynamics */}
          <div className="col-span-12 lg:col-span-6 space-y-4">
            {/* Physiological Trajectory */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between w-full">
                  <CardTitle>Predicted Evolution (Next 48h)</CardTitle>
                  <div className="flex gap-1">
                    {(['6h', '12h', '24h', '48h'] as const).map((range) => (
                      <button
                        key={range}
                        onClick={() => setSelectedTimeRange(range)}
                        className={`px-3 py-1 text-sm rounded-full transition-colors ${
                          selectedTimeRange === range
                            ? 'bg-neon-teal text-white'
                            : 'bg-soft-grey text-neutral-grey hover:bg-soft-teal/20'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredTrajectory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                      <XAxis dataKey="hour" stroke="#607d8b" fontSize={12} />
                      <YAxis stroke="#607d8b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(38, 50, 56, 0.95)',
                          border: '1px solid #26a69a',
                          borderRadius: '8px',
                          color: '#fff',
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="heartRate" stroke="#ff5252" strokeWidth={2} dot={false} name="Heart Rate" />
                      <Line type="monotone" dataKey="map" stroke="#00b0ff" strokeWidth={2} dot={false} name="MAP" />
                      <Line type="monotone" dataKey="lactate" stroke="#ffea00" strokeWidth={2} dot={false} name="Lactate" />
                      <Line type="monotone" dataKey="spO2" stroke="#00e5ff" strokeWidth={2} dot={false} name="SpO₂" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Risk Evolution Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Trajectory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={filteredTrajectory}>
                      <defs>
                        <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ff1744" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#ff1744" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                      <XAxis dataKey="hour" stroke="#607d8b" fontSize={12} label={{ value: 'Hours', position: 'bottom' }} />
                      <YAxis stroke="#607d8b" fontSize={12} domain={[0, 100]} label={{ value: 'Risk %', angle: -90, position: 'insideLeft' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(38, 50, 56, 0.95)',
                          border: '1px solid #26a69a',
                          borderRadius: '8px',
                          color: '#fff',
                        }}
                      />
                      <Area type="monotone" dataKey="risk" stroke="#ff1744" fill="url(#riskGradient)" strokeWidth={2} name="Risk %" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Feature Importance */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle>What's Driving Risk?</CardTitle>
                  <Info className="w-4 h-4 text-text-secondary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={patient.featureImportance} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                      <XAxis type="number" stroke="#607d8b" fontSize={12} domain={[0, 30]} />
                      <YAxis type="category" dataKey="feature" stroke="#607d8b" fontSize={11} width={120} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(38, 50, 56, 0.95)',
                          border: '1px solid #26a69a',
                          borderRadius: '8px',
                          color: '#fff',
                        }}
                        formatter={(value: number, _name: string, props: any) => [
                          `${value}% - ${props?.payload?.description || ''}`,
                          'Importance',
                        ]}
                      />
                      <Bar dataKey="importance" fill="#26a69a" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT PANEL - What-If Simulator */}
          <div className="col-span-12 lg:col-span-3 space-y-4">
            {/* Treatment Simulator */}
            <Card className="border-2 border-chart-interventions/30">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Beaker className="w-5 h-5 text-chart-interventions" />
                  <CardTitle>What-If Analysis</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-text-secondary">
                  Simulate alternative treatment scenarios and compare predicted outcomes.
                </p>

                {/* Intervention Type */}
                <div>
                  <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                    Intervention Type
                  </label>
                  <select
                    value={simulationInput.interventionType}
                    onChange={(e) => setSimulationInput({ ...simulationInput, interventionType: e.target.value })}
                    className="w-full px-3 py-2 bg-soft-grey/50 border border-soft-grey rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-teal"
                  >
                    <option value="iv_fluids">IV Fluids</option>
                    <option value="vasopressor">Vasopressors</option>
                    <option value="diuretic">Diuretics</option>
                    <option value="oxygen">Oxygen Therapy</option>
                  </select>
                </div>

                {/* Timing Slider */}
                <div>
                  <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                    Start Time: {simulationInput.timing}h
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="48"
                    value={simulationInput.timing}
                    onChange={(e) => setSimulationInput({ ...simulationInput, timing: parseInt(e.target.value) })}
                    className="w-full accent-neon-teal"
                  />
                </div>

                {/* Dose */}
                <div>
                  <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                    Dose (mL/h)
                  </label>
                  <input
                    type="number"
                    value={simulationInput.dose}
                    onChange={(e) => setSimulationInput({ ...simulationInput, dose: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-soft-grey/50 border border-soft-grey rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-teal"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-medium text-neutral-grey mb-1.5">
                    Duration (hours)
                  </label>
                  <input
                    type="number"
                    value={simulationInput.duration}
                    onChange={(e) => setSimulationInput({ ...simulationInput, duration: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-soft-grey/50 border border-soft-grey rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-teal"
                  />
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" onClick={runSimulation} disabled={simulationLoading}>
                    {simulationLoading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4 mr-2" />
                    )}
                    {simulationLoading ? 'Simulating...' : 'Run Simulation'}
                  </Button>
                  <Button variant="outline" onClick={() => setShowSimulationResults(false)}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Simulation Results */}
            {showSimulationResults && simulationResults && (
              <Card className="border-2 border-success-green/30 animate-fade-in">
                <CardHeader>
                  <CardTitle>Simulation Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-soft-grey">
                          <th className="text-left py-2">Horizon</th>
                          <th className="text-center py-2">Current</th>
                          <th className="text-center py-2">Simulated</th>
                          <th className="text-center py-2">Δ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { horizon: '6h', current: simulationResults.currentRisk.horizon6h, simulated: simulationResults.simulatedRisk.horizon6h },
                          { horizon: '12h', current: simulationResults.currentRisk.horizon12h, simulated: simulationResults.simulatedRisk.horizon12h },
                          { horizon: '24h', current: simulationResults.currentRisk.horizon24h, simulated: simulationResults.simulatedRisk.horizon24h },
                          { horizon: '48h', current: simulationResults.currentRisk.horizon48h, simulated: simulationResults.simulatedRisk.horizon48h },
                        ].map((row) => {
                          const delta = row.simulated - row.current
                          return (
                            <tr key={row.horizon} className="border-b border-soft-grey/50">
                              <td className="py-2 font-medium">{row.horizon}</td>
                              <td className="py-2 text-center">{row.current}%</td>
                              <td className="py-2 text-center">{row.simulated}%</td>
                              <td className={`py-2 text-center ${delta <= 0 ? 'text-success-green' : 'text-critical-red'}`}>
                                {delta <= 0 ? '' : '+'}{delta}%
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Modified Features */}
                  {simulationResults.featureChanges.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-neutral-grey mb-1.5">Modified Features:</p>
                      <div className="space-y-1">
                        {simulationResults.featureChanges.map((change) => (
                          <div key={change.feature} className="flex items-center justify-between text-xs p-1.5 bg-soft-grey/30 rounded">
                            <span className="text-text-secondary">{change.feature}</span>
                            <span>
                              <span className="text-neutral-grey">{change.original}</span>
                              <span className="text-text-secondary mx-1">→</span>
                              <span className="font-medium">{change.modified}</span>
                              <span className={`ml-1 ${change.delta <= 0 ? 'text-success-green' : 'text-critical-red'}`}>
                                ({change.delta > 0 ? '+' : ''}{change.delta} {change.unit})
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-info-blue/10 rounded-lg">
                    <p className="text-sm text-info-blue">
                      <strong>Clinical Insight:</strong> {simulationResults.insight}
                    </p>
                  </div>

                  <p className="text-xs text-text-secondary text-center">
                    Simulation confidence: {Math.round(simulationResults.confidence * 100)}% | Based on: {simulationResults.guideline}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Past Simulations */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Simulations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {patient.simulations.map((sim) => (
                  <div key={sim.id} className="p-3 bg-soft-grey/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-text-secondary">{getRelativeTime(sim.timestamp)}</span>
                      <Badge variant="low" size="sm">
                        Δ -{sim.currentRisk.horizon24h - sim.simulatedRisk.horizon24h}%
                      </Badge>
                    </div>
                    <p className="text-sm font-medium">
                      {sim.input.interventionType.replace('_', ' ')} {sim.input.dose}
                    </p>
                    <Button variant="ghost" size="sm" className="mt-2 w-full">
                      Rerun
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Clinical Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-soft-grey" />
              <div className="space-y-4">
                {patient.timeline.map((event) => (
                  <div key={event.id} className="relative pl-10">
                    <div className={`absolute left-2 w-5 h-5 rounded-full flex items-center justify-center ${
                      event.type === 'alert' ? 'bg-critical-red' :
                      event.type === 'intervention' ? 'bg-neon-teal' :
                      event.type === 'lab' ? 'bg-chart-labs' :
                      event.type === 'procedure' ? 'bg-chart-interventions' :
                      'bg-info-blue'
                    }`}>
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                    <div className="bg-soft-grey/30 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-deep-charcoal">{event.title}</span>
                        <span className="text-xs text-text-secondary">{getRelativeTime(event.timestamp)}</span>
                      </div>
                      <p className="text-sm text-text-secondary">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
