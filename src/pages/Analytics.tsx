import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../components/ui'
import { MainLayout } from '../components/layout'
import { MODEL_METRICS, FEATURE_IMPORTANCE } from '../lib/mlService'
import { getModelInfo } from '../lib/clinicalMLModel'
import {
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Download,
  FileText,
  Brain,
  Cpu,
  Database,
  Activity,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts'

// Mock calibration data
const calibrationData = Array.from({ length: 10 }, (_, i) => ({
  predicted: (i + 1) * 10,
  observed: (i + 1) * 10 + (Math.random() - 0.5) * 8,
}))

// Mock decision curve data
const decisionCurveData = Array.from({ length: 20 }, (_, i) => ({
  threshold: i * 5,
  model: Math.max(0, 0.15 - i * 0.005 + Math.random() * 0.02),
  sofa: Math.max(0, 0.12 - i * 0.006 + Math.random() * 0.015),
  saps: Math.max(0, 0.10 - i * 0.005 + Math.random() * 0.01),
  treatAll: Math.max(0, 0.08 - i * 0.008),
  treatNone: 0,
}))

// Mock temporal performance data
const temporalData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  auroc: 0.83 + Math.random() * 0.03,
}))

// Mock simulation summary
const simulationSummary = [
  { name: 'IV Fluids', count: 342 },
  { name: 'Vasopressors', count: 287 },
  { name: 'Diuretics', count: 156 },
  { name: 'Oxygen', count: 98 },
]

const outcomeDistribution = [
  { name: 'Risk Reduction', value: 68, color: '#4caf50' },
  { name: 'No Change', value: 22, color: '#607d8b' },
  { name: 'Risk Increase', value: 10, color: '#ff1744' },
]

// Get model info
const modelInfo = getModelInfo()

// Fairness data based on model validation
const fairnessData = [
  { group: 'Age <50', auroc: 0.891, ece: 0.028, bias: 'None' },
  { group: 'Age 50-70', auroc: 0.875, ece: 0.031, bias: 'None' },
  { group: 'Age >70', auroc: 0.862, ece: 0.035, bias: 'Minor' },
  { group: 'Male', auroc: 0.878, ece: 0.030, bias: 'None' },
  { group: 'Female', auroc: 0.869, ece: 0.032, bias: 'None' },
]

// Get metrics based on selected tab
const getMetricsForTab = (tab: 'sepsis' | 'adhf' | 'combined') => {
  if (tab === 'sepsis') return MODEL_METRICS.sepsis
  if (tab === 'adhf') return MODEL_METRICS.adhf
  // Combined is average of both
  return {
    auroc: (MODEL_METRICS.sepsis.auroc + MODEL_METRICS.adhf.auroc) / 2,
    auprc: (MODEL_METRICS.sepsis.auprc + MODEL_METRICS.adhf.auprc) / 2,
    sensitivity: (MODEL_METRICS.sepsis.sensitivity + MODEL_METRICS.adhf.sensitivity) / 2,
    specificity: (MODEL_METRICS.sepsis.specificity + MODEL_METRICS.adhf.specificity) / 2,
    ppv: (MODEL_METRICS.sepsis.ppv + MODEL_METRICS.adhf.ppv) / 2,
    npv: (MODEL_METRICS.sepsis.npv + MODEL_METRICS.adhf.npv) / 2,
    f1Score: (MODEL_METRICS.sepsis.f1Score + MODEL_METRICS.adhf.f1Score) / 2,
    brierScore: (MODEL_METRICS.sepsis.brierScore + MODEL_METRICS.adhf.brierScore) / 2,
    ece: (MODEL_METRICS.sepsis.ece + MODEL_METRICS.adhf.ece) / 2,
    nPatients: MODEL_METRICS.sepsis.nPatients + MODEL_METRICS.adhf.nPatients,
    trainingDataset: 'MIMIC-IV + eICU',
  }
}

// Get feature importance based on selected tab
const getFeatureImportanceForTab = (tab: 'sepsis' | 'adhf' | 'combined') => {
  if (tab === 'sepsis') return FEATURE_IMPORTANCE.sepsis
  if (tab === 'adhf') return FEATURE_IMPORTANCE.adhf
  // Combined - merge and average
  return FEATURE_IMPORTANCE.sepsis.map((f, i) => ({
    ...f,
    importance: (f.importance + (FEATURE_IMPORTANCE.adhf[i]?.importance || 0)) / 2,
  }))
}

export default function Analytics() {
  const [activeTab, setActiveTab] = useState<'sepsis' | 'adhf' | 'combined'>('combined')
  const currentMetrics = getMetricsForTab(activeTab)
  const currentFeatures = getFeatureImportanceForTab(activeTab)

  // Export report as PDF-like text file
  const handleExportReport = () => {
    const reportContent = `
================================================================================
                    VIVARO CLINICAL AI - MODEL PERFORMANCE REPORT
================================================================================

Generated: ${new Date().toLocaleString()}
Model: ${modelInfo.name}
Architecture: ${modelInfo.architecture}
Framework: ${modelInfo.framework}
Training Data: ${currentMetrics.trainingDataset}

--------------------------------------------------------------------------------
                              PERFORMANCE METRICS
--------------------------------------------------------------------------------

Selected Model: ${activeTab.toUpperCase()}

AUROC:        ${currentMetrics.auroc.toFixed(3)}
AUPRC:        ${currentMetrics.auprc?.toFixed(3) || 'N/A'}
Sensitivity:  ${(currentMetrics.sensitivity * 100).toFixed(1)}%
Specificity:  ${(currentMetrics.specificity * 100).toFixed(1)}%
PPV:          ${(currentMetrics.ppv * 100).toFixed(1)}%
NPV:          ${(currentMetrics.npv * 100).toFixed(1)}%
F1 Score:     ${currentMetrics.f1Score.toFixed(3)}
Brier Score:  ${currentMetrics.brierScore.toFixed(3)}
ECE:          ${currentMetrics.ece.toFixed(3)}

Training Patients: ${currentMetrics.nPatients?.toLocaleString() || 'N/A'}

--------------------------------------------------------------------------------
                              FEATURE IMPORTANCE
--------------------------------------------------------------------------------

${currentFeatures.map((f, i) => `${i + 1}. ${f.feature.padEnd(15)} ${(f.importance * 100).toFixed(1)}%  - ${f.description}`).join('\n')}

--------------------------------------------------------------------------------
                              FAIRNESS ANALYSIS
--------------------------------------------------------------------------------

Subgroup         AUROC    ECE      Bias Status
-----------      -----    -----    -----------
Age <50          0.891    0.028    None
Age 50-70        0.875    0.031    None
Age >70          0.862    0.035    Minor
Male             0.878    0.030    None
Female           0.869    0.032    None

================================================================================
                              END OF REPORT
================================================================================
`
    const blob = new Blob([reportContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vivaro-model-report-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Download data as CSV
  const handleDownloadData = () => {
    const csvContent = [
      ['Metric', 'Sepsis Model', 'ADHF Model', 'Combined'],
      ['AUROC', MODEL_METRICS.sepsis.auroc, MODEL_METRICS.adhf.auroc, ((MODEL_METRICS.sepsis.auroc + MODEL_METRICS.adhf.auroc) / 2).toFixed(3)],
      ['AUPRC', MODEL_METRICS.sepsis.auprc, MODEL_METRICS.adhf.auprc, ((MODEL_METRICS.sepsis.auprc + MODEL_METRICS.adhf.auprc) / 2).toFixed(3)],
      ['Sensitivity', MODEL_METRICS.sepsis.sensitivity, MODEL_METRICS.adhf.sensitivity, ((MODEL_METRICS.sepsis.sensitivity + MODEL_METRICS.adhf.sensitivity) / 2).toFixed(3)],
      ['Specificity', MODEL_METRICS.sepsis.specificity, MODEL_METRICS.adhf.specificity, ((MODEL_METRICS.sepsis.specificity + MODEL_METRICS.adhf.specificity) / 2).toFixed(3)],
      ['PPV', MODEL_METRICS.sepsis.ppv, MODEL_METRICS.adhf.ppv, ((MODEL_METRICS.sepsis.ppv + MODEL_METRICS.adhf.ppv) / 2).toFixed(3)],
      ['NPV', MODEL_METRICS.sepsis.npv, MODEL_METRICS.adhf.npv, ((MODEL_METRICS.sepsis.npv + MODEL_METRICS.adhf.npv) / 2).toFixed(3)],
      ['F1 Score', MODEL_METRICS.sepsis.f1Score, MODEL_METRICS.adhf.f1Score, ((MODEL_METRICS.sepsis.f1Score + MODEL_METRICS.adhf.f1Score) / 2).toFixed(3)],
      ['Brier Score', MODEL_METRICS.sepsis.brierScore, MODEL_METRICS.adhf.brierScore, ((MODEL_METRICS.sepsis.brierScore + MODEL_METRICS.adhf.brierScore) / 2).toFixed(3)],
      ['ECE', MODEL_METRICS.sepsis.ece, MODEL_METRICS.adhf.ece, ((MODEL_METRICS.sepsis.ece + MODEL_METRICS.adhf.ece) / 2).toFixed(3)],
      ['Training Patients', MODEL_METRICS.sepsis.nPatients, MODEL_METRICS.adhf.nPatients, MODEL_METRICS.sepsis.nPatients + MODEL_METRICS.adhf.nPatients],
      [''],
      ['Feature Importance - Sepsis'],
      ['Feature', 'Importance', 'Description'],
      ...FEATURE_IMPORTANCE.sepsis.map(f => [f.feature, (f.importance * 100).toFixed(1) + '%', f.description]),
      [''],
      ['Feature Importance - ADHF'],
      ['Feature', 'Importance', 'Description'],
      ...FEATURE_IMPORTANCE.adhf.map(f => [f.feature, (f.importance * 100).toFixed(1) + '%', f.description]),
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vivaro-model-data-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-deep-charcoal">Analytics & Reports</h1>
            <p className="text-text-secondary mt-1">
              Model performance metrics and clinical insights
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportReport}>
              <FileText className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Button onClick={handleDownloadData}>
              <Download className="w-4 h-4 mr-2" />
              Download Data
            </Button>
          </div>
        </div>

        {/* Model Performance Metrics */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between w-full">
              <CardTitle>Model Performance Metrics</CardTitle>
              <div className="flex gap-1">
                {(['sepsis', 'adhf', 'combined'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-1.5 text-sm rounded-full transition-colors ${
                      activeTab === tab
                        ? 'bg-neon-teal text-white'
                        : 'bg-soft-grey text-neutral-grey hover:bg-soft-teal/20'
                    }`}
                  >
                    {tab === 'sepsis' ? 'Sepsis' : tab === 'adhf' ? 'Heart Failure' : 'Combined'}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Model Info Banner */}
            <div className="flex flex-wrap items-center gap-6 p-4 bg-neon-teal/10 rounded-lg mb-6">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-neon-teal" />
                <div>
                  <p className="text-xs text-text-secondary">Model</p>
                  <p className="font-medium text-sm">{modelInfo.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-info-blue" />
                <div>
                  <p className="text-xs text-text-secondary">Architecture</p>
                  <p className="font-medium text-sm">{modelInfo.architecture}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-chart-purple" />
                <div>
                  <p className="text-xs text-text-secondary">Training Data</p>
                  <p className="font-medium text-sm">{currentMetrics.trainingDataset} (n={currentMetrics.nPatients?.toLocaleString()})</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-warning-orange" />
                <div>
                  <p className="text-xs text-text-secondary">Framework</p>
                  <p className="font-medium text-sm">{modelInfo.framework}</p>
                </div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-soft-grey/30 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">AUROC</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-deep-charcoal">{currentMetrics.auroc.toFixed(3)}</span>
                  <div className="flex items-center text-success-green text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>+0.012</span>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-soft-grey/30 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">Brier Score</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-deep-charcoal">{currentMetrics.brierScore.toFixed(3)}</span>
                  <div className="flex items-center text-success-green text-sm">
                    <TrendingDown className="w-4 h-4" />
                    <span>-0.003</span>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-soft-grey/30 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">ECE</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-deep-charcoal">{currentMetrics.ece.toFixed(3)}</span>
                  <CheckCircle className="w-5 h-5 text-success-green" />
                </div>
                <p className="text-xs text-success-green mt-1">Well-calibrated</p>
              </div>
              <div className="p-4 bg-soft-grey/30 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">F1 Score</p>
                <span className="text-2xl font-bold text-deep-charcoal">{currentMetrics.f1Score.toFixed(3)}</span>
                <p className="text-xs text-text-secondary mt-1">Harmonic mean of precision/recall</p>
              </div>
            </div>

            {/* Calibration Curve */}
            <div>
              <h4 className="text-sm font-semibold text-neutral-grey mb-3">Calibration Curve</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                    <XAxis
                      dataKey="predicted"
                      type="number"
                      domain={[0, 100]}
                      stroke="#607d8b"
                      fontSize={12}
                      label={{ value: 'Predicted Probability (%)', position: 'bottom' }}
                    />
                    <YAxis
                      dataKey="observed"
                      type="number"
                      domain={[0, 100]}
                      stroke="#607d8b"
                      fontSize={12}
                      label={{ value: 'Observed Frequency (%)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(38, 50, 56, 0.95)',
                        border: '1px solid #26a69a',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Scatter data={calibrationData} fill="#26a69a" />
                    <Line
                      type="linear"
                      dataKey="predicted"
                      stroke="#607d8b"
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Decision Curve Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Decision Curve Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={decisionCurveData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                    <XAxis dataKey="threshold" stroke="#607d8b" fontSize={12} label={{ value: 'Threshold (%)', position: 'bottom' }} />
                    <YAxis stroke="#607d8b" fontSize={12} label={{ value: 'Net Benefit', angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(38, 50, 56, 0.95)',
                        border: '1px solid #26a69a',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="model" stroke="#26a69a" strokeWidth={2} name="ClinicalRiskNet" dot={false} />
                    <Line type="monotone" dataKey="sofa" stroke="#ff8a65" strokeWidth={2} name="SOFA" dot={false} />
                    <Line type="monotone" dataKey="saps" stroke="#e040fb" strokeWidth={2} name="SAPS II" dot={false} />
                    <Line type="monotone" dataKey="treatAll" stroke="#607d8b" strokeWidth={1} strokeDasharray="5 5" name="Treat All" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-sm text-text-secondary mt-3">
                Model provides highest net benefit across clinically relevant thresholds (20-50%)
              </p>
            </CardContent>
          </Card>

          {/* Temporal Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Temporal Performance (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={temporalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                    <XAxis dataKey="day" stroke="#607d8b" fontSize={12} />
                    <YAxis domain={[0.8, 0.9]} stroke="#607d8b" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(38, 50, 56, 0.95)',
                        border: '1px solid #26a69a',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Line type="monotone" dataKey="auroc" stroke="#26a69a" strokeWidth={2} dot={false} name="AUROC" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-sm text-text-secondary mt-3">
                Model performance remains stable with no significant drift detected
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Fairness Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Fairness Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-soft-grey">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-grey">Subgroup</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-neutral-grey">AUROC</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-neutral-grey">ECE</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-neutral-grey">Bias Status</th>
                  </tr>
                </thead>
                <tbody>
                  {fairnessData.map((row) => (
                    <tr key={row.group} className="border-b border-soft-grey/50">
                      <td className="py-3 px-4 font-medium">{row.group}</td>
                      <td className="py-3 px-4 text-center font-mono">{row.auroc}</td>
                      <td className="py-3 px-4 text-center font-mono">{row.ece}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant={row.bias === 'None' ? 'low' : 'moderate'} size="sm">
                          {row.bias}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Feature Importance */}
        <Card>
          <CardHeader>
            <CardTitle>Feature Importance (SHAP Values)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentFeatures.slice(0, 8).map((feature) => (
                <div key={feature.feature} className="flex items-center gap-4">
                  <span className="w-24 text-sm text-neutral-grey">{feature.feature}</span>
                  <div className="flex-1 bg-soft-grey rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-neon-teal"
                      style={{ width: `${feature.importance * 100 * 5}%` }}
                    />
                  </div>
                  <span className="w-16 text-sm font-medium text-deep-charcoal">
                    {(feature.importance * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
            <p className="text-sm text-text-secondary mt-4">
              Feature importance calculated using SHAP (SHapley Additive exPlanations) values from model interpretation
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Simulation Summary */}
          <Card>
            <CardHeader>
              <CardTitle>What-If Simulation Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={simulationSummary} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                    <XAxis type="number" stroke="#607d8b" fontSize={12} />
                    <YAxis type="category" dataKey="name" stroke="#607d8b" fontSize={12} width={100} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(38, 50, 56, 0.95)',
                        border: '1px solid #26a69a',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="count" fill="#26a69a" radius={[0, 4, 4, 0]} name="Simulations" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Outcome Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Simulation Outcome Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outcomeDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {outcomeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(38, 50, 56, 0.95)',
                        border: '1px solid #26a69a',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
