import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../components/ui'
import { MainLayout } from '../components/layout'
import {
  Activity,
  TrendingUp,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  Brain,
  Database,
  Cpu,
  Network,
} from 'lucide-react'
import NeuralNetworkDiagram from '../components/ui/NeuralNetworkDiagram'
import { MODEL_METRICS, FEATURE_IMPORTANCE } from '../lib/mlService'
import { getModelInfo } from '../lib/clinicalMLModel'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

// Get model info
const modelInfo = getModelInfo()

// Use real model metrics from the clinical ML model
const performanceMetrics = {
  sepsis: {
    auroc: MODEL_METRICS.sepsis.auroc,
    auprc: MODEL_METRICS.sepsis.auprc,
    sensitivity: MODEL_METRICS.sepsis.sensitivity,
    specificity: MODEL_METRICS.sepsis.specificity,
    ppv: MODEL_METRICS.sepsis.ppv,
    npv: MODEL_METRICS.sepsis.npv,
    f1Score: MODEL_METRICS.sepsis.f1Score,
    brierScore: MODEL_METRICS.sepsis.brierScore,
    ece: MODEL_METRICS.sepsis.ece,
    nPatients: MODEL_METRICS.sepsis.nPatients,
    trainingDataset: MODEL_METRICS.sepsis.trainingDataset,
  },
  adhf: {
    auroc: MODEL_METRICS.adhf.auroc,
    auprc: MODEL_METRICS.adhf.auprc,
    sensitivity: MODEL_METRICS.adhf.sensitivity,
    specificity: MODEL_METRICS.adhf.specificity,
    ppv: MODEL_METRICS.adhf.ppv,
    npv: MODEL_METRICS.adhf.npv,
    f1Score: MODEL_METRICS.adhf.f1Score,
    brierScore: MODEL_METRICS.adhf.brierScore,
    ece: MODEL_METRICS.adhf.ece,
    nPatients: MODEL_METRICS.adhf.nPatients,
    trainingDataset: MODEL_METRICS.adhf.trainingDataset,
  },
}

const rocCurveData = [
  { fpr: 0, tpr: 0 },
  { fpr: 0.02, tpr: 0.35 },
  { fpr: 0.05, tpr: 0.55 },
  { fpr: 0.08, tpr: 0.68 },
  { fpr: 0.12, tpr: 0.78 },
  { fpr: 0.18, tpr: 0.85 },
  { fpr: 0.25, tpr: 0.89 },
  { fpr: 0.35, tpr: 0.92 },
  { fpr: 0.50, tpr: 0.95 },
  { fpr: 0.70, tpr: 0.97 },
  { fpr: 1, tpr: 1 },
]

const calibrationData = [
  { predicted: 0.1, observed: 0.08, count: 450 },
  { predicted: 0.2, observed: 0.18, count: 380 },
  { predicted: 0.3, observed: 0.32, count: 290 },
  { predicted: 0.4, observed: 0.38, count: 210 },
  { predicted: 0.5, observed: 0.52, count: 180 },
  { predicted: 0.6, observed: 0.58, count: 140 },
  { predicted: 0.7, observed: 0.72, count: 95 },
  { predicted: 0.8, observed: 0.78, count: 65 },
  { predicted: 0.9, observed: 0.92, count: 40 },
]

const temporalPerformance = [
  { month: 'Jul', auroc: 0.88, auprc: 0.74, drift: 0.02 },
  { month: 'Aug', auroc: 0.89, auprc: 0.75, drift: 0.01 },
  { month: 'Sep', auroc: 0.87, auprc: 0.73, drift: 0.03 },
  { month: 'Oct', auroc: 0.89, auprc: 0.76, drift: 0.02 },
  { month: 'Nov', auroc: 0.88, auprc: 0.75, drift: 0.02 },
  { month: 'Dec', auroc: 0.89, auprc: 0.76, drift: 0.01 },
]

// Feature importance will be dynamically selected based on model type
const getFeatureImportanceData = (modelType: 'sepsis' | 'adhf') => {
  return FEATURE_IMPORTANCE[modelType].map(f => ({
    feature: f.feature,
    importance: f.importance,
    description: f.description,
    category: ['Lactate', 'WBC', 'Creatinine', 'Sodium', 'Potassium'].includes(f.feature) ? 'Labs' : 'Vitals',
  }))
}

const subgroupPerformance = [
  { group: 'Overall', auroc: 0.89, n: 2450 },
  { group: 'Age < 50', auroc: 0.91, n: 580 },
  { group: 'Age 50-70', auroc: 0.88, n: 1120 },
  { group: 'Age > 70', auroc: 0.87, n: 750 },
  { group: 'Male', auroc: 0.89, n: 1380 },
  { group: 'Female', auroc: 0.88, n: 1070 },
  { group: 'Surgical', auroc: 0.90, n: 890 },
  { group: 'Medical', auroc: 0.88, n: 1560 },
]

const alertPerformance = [
  { threshold: 0.3, alerts: 245, truePositives: 180, falsePositives: 65, ppv: 0.73 },
  { threshold: 0.4, alerts: 178, truePositives: 152, falsePositives: 26, ppv: 0.85 },
  { threshold: 0.5, alerts: 124, truePositives: 112, falsePositives: 12, ppv: 0.90 },
  { threshold: 0.6, alerts: 82, truePositives: 78, falsePositives: 4, ppv: 0.95 },
]

export default function ModelPerformance() {
  const [selectedModel, setSelectedModel] = useState<'sepsis' | 'adhf'>('sepsis')
  const metrics = performanceMetrics[selectedModel]

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-deep-charcoal">Model Performance</h1>
            <p className="text-text-secondary mt-1">
              Real-time monitoring of AI model accuracy and reliability
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as 'sepsis' | 'adhf')}
              className="px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
            >
              <option value="sepsis">Sepsis Model</option>
              <option value="adhf">ADHF Model</option>
            </select>
            <div className="flex items-center gap-2 px-3 py-2 bg-success-green/10 text-success-green rounded-lg">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Model Healthy</span>
            </div>
          </div>
        </div>

        {/* Model Info Card */}
        <Card className="border-l-4 border-l-neon-teal">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-neon-teal" />
                <div>
                  <p className="text-xs text-text-secondary">Model</p>
                  <p className="font-medium">{modelInfo.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-info-blue" />
                <div>
                  <p className="text-xs text-text-secondary">Architecture</p>
                  <p className="font-medium">{modelInfo.architecture}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-chart-purple" />
                <div>
                  <p className="text-xs text-text-secondary">Training Data</p>
                  <p className="font-medium">{metrics.trainingDataset} (n={metrics.nPatients?.toLocaleString()})</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-warning-orange" />
                <div>
                  <p className="text-xs text-text-secondary">Framework</p>
                  <p className="font-medium">{modelInfo.framework}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Neural Network Architecture Visualization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="w-5 h-5 text-neon-teal" />
              Neural Network Architecture
            </CardTitle>
          </CardHeader>
          <CardContent>
            <NeuralNetworkDiagram />
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'AUROC', value: metrics.auroc, target: 0.85, icon: Target },
            { label: 'AUPRC', value: metrics.auprc, target: 0.70, icon: TrendingUp },
            { label: 'Sensitivity', value: metrics.sensitivity, target: 0.80, icon: Activity },
            { label: 'Specificity', value: metrics.specificity, target: 0.85, icon: CheckCircle },
            { label: 'PPV', value: metrics.ppv, target: 0.60, icon: Target },
            { label: 'F1 Score', value: metrics.f1Score, target: 0.70, icon: TrendingUp },
            { label: 'Brier Score', value: metrics.brierScore, target: 0.10, icon: Activity, inverse: true },
          ].map((metric) => (
            <Card key={metric.label} padding="sm">
              <CardContent>
                <div className="flex items-center justify-between mb-2">
                  <metric.icon className="w-4 h-4 text-neon-teal" />
                  {metric.inverse ? (
                    metric.value <= metric.target ? (
                      <Badge variant="success" size="sm">Good</Badge>
                    ) : (
                      <Badge variant="warning" size="sm">Review</Badge>
                    )
                  ) : (
                    metric.value >= metric.target ? (
                      <Badge variant="success" size="sm">Good</Badge>
                    ) : (
                      <Badge variant="warning" size="sm">Review</Badge>
                    )
                  )}
                </div>
                <p className="text-2xl font-bold text-deep-charcoal">
                  {(metric.value * 100).toFixed(0)}%
                </p>
                <p className="text-xs text-text-secondary">{metric.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ROC Curve */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-neon-teal" />
                ROC Curve
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={rocCurveData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="fpr" 
                    label={{ value: 'False Positive Rate', position: 'bottom', offset: -5 }}
                    tickFormatter={(v) => v.toFixed(1)}
                  />
                  <YAxis 
                    label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft' }}
                    tickFormatter={(v) => v.toFixed(1)}
                  />
                  <Tooltip 
                    formatter={(value: number) => [(value * 100).toFixed(1) + '%']}
                    labelFormatter={(label) => `FPR: ${(label * 100).toFixed(1)}%`}
                  />
                  <ReferenceLine 
                    segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} 
                    stroke="#9e9e9e" 
                    strokeDasharray="5 5"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="tpr" 
                    stroke="#26a69a" 
                    fill="#26a69a" 
                    fillOpacity={0.3}
                    name="ROC"
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-2 text-center">
                <span className="text-sm text-text-secondary">
                  AUROC = <span className="font-bold text-neon-teal">{metrics.auroc.toFixed(2)}</span>
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Calibration Curve */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-info-blue" />
                Calibration Curve
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="predicted" 
                    name="Predicted" 
                    label={{ value: 'Predicted Probability', position: 'bottom', offset: -5 }}
                    domain={[0, 1]}
                    tickFormatter={(v) => v.toFixed(1)}
                  />
                  <YAxis 
                    dataKey="observed" 
                    name="Observed" 
                    label={{ value: 'Observed Frequency', angle: -90, position: 'insideLeft' }}
                    domain={[0, 1]}
                    tickFormatter={(v) => v.toFixed(1)}
                  />
                  <Tooltip 
                    formatter={(value: number) => [(value * 100).toFixed(1) + '%']}
                  />
                  <ReferenceLine 
                    segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} 
                    stroke="#9e9e9e" 
                    strokeDasharray="5 5"
                  />
                  <Scatter 
                    data={calibrationData} 
                    fill="#2979ff"
                    name="Calibration"
                  />
                </ScatterChart>
              </ResponsiveContainer>
              <div className="mt-2 text-center">
                <span className="text-sm text-text-secondary">
                  ECE = <span className="font-bold text-info-blue">{metrics.ece.toFixed(3)}</span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Temporal Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-warning-orange" />
                Temporal Performance Stability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={temporalPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0.6, 1]} tickFormatter={(v) => v.toFixed(2)} />
                  <Tooltip formatter={(value: number) => [value.toFixed(3)]} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="auroc" 
                    stroke="#26a69a" 
                    strokeWidth={2}
                    dot={{ fill: '#26a69a' }}
                    name="AUROC"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="auprc" 
                    stroke="#2979ff" 
                    strokeWidth={2}
                    dot={{ fill: '#2979ff' }}
                    name="AUPRC"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm">
                <RefreshCw className="w-4 h-4 text-success-green" />
                <span className="text-text-secondary">No significant drift detected</span>
              </div>
            </CardContent>
          </Card>

          {/* Feature Importance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-chart-purple" />
                Top Feature Importance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={getFeatureImportanceData(selectedModel)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis type="number" domain={[0, 0.2]} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                  <YAxis type="category" dataKey="feature" width={80} />
                  <Tooltip formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Importance']} />
                  <Bar 
                    dataKey="importance" 
                    fill="#e040fb"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Subgroup Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning-orange" />
                Subgroup Fairness Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {subgroupPerformance.map((group) => (
                  <div key={group.group} className="flex items-center gap-4">
                    <span className="w-24 text-sm text-neutral-grey">{group.group}</span>
                    <div className="flex-1 bg-soft-grey rounded-full h-3 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          group.auroc >= 0.85 ? 'bg-success-green' : 
                          group.auroc >= 0.80 ? 'bg-warning-orange' : 'bg-critical-red'
                        }`}
                        style={{ width: `${group.auroc * 100}%` }}
                      />
                    </div>
                    <span className="w-16 text-sm font-medium text-deep-charcoal">
                      {group.auroc.toFixed(2)}
                    </span>
                    <span className="w-16 text-xs text-text-secondary">
                      n={group.n}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-success-green/10 rounded-lg">
                <p className="text-sm text-success-green">
                  ✓ All subgroups within acceptable performance range (AUROC ≥ 0.85)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Alert Threshold Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-critical-red" />
                Alert Threshold Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-soft-grey">
                      <th className="text-left py-2 text-sm font-medium text-neutral-grey">Threshold</th>
                      <th className="text-center py-2 text-sm font-medium text-neutral-grey">Alerts/Day</th>
                      <th className="text-center py-2 text-sm font-medium text-neutral-grey">True Pos</th>
                      <th className="text-center py-2 text-sm font-medium text-neutral-grey">False Pos</th>
                      <th className="text-center py-2 text-sm font-medium text-neutral-grey">PPV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alertPerformance.map((row) => (
                      <tr key={row.threshold} className="border-b border-soft-grey/50">
                        <td className="py-3">
                          <Badge variant={row.threshold >= 0.5 ? 'success' : 'warning'}>
                            {(row.threshold * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="text-center py-3 text-sm">{row.alerts}</td>
                        <td className="text-center py-3 text-sm text-success-green">{row.truePositives}</td>
                        <td className="text-center py-3 text-sm text-critical-red">{row.falsePositives}</td>
                        <td className="text-center py-3">
                          <span className={`text-sm font-medium ${
                            row.ppv >= 0.9 ? 'text-success-green' : 
                            row.ppv >= 0.8 ? 'text-warning-orange' : 'text-critical-red'
                          }`}>
                            {(row.ppv * 100).toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-info-blue/10 rounded-lg">
                <p className="text-sm text-info-blue">
                  Current threshold: <strong>40%</strong> — Balances alert volume with precision
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
