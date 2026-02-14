export type UserRole = 'clinician' | 'administrator' | 'researcher'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
  createdAt: string
}

export type Condition = 'sepsis' | 'adhf'

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical'

export interface Patient {
  id: string
  mrn: string
  name: string
  age: number
  sex: 'M' | 'F'
  bed: string
  condition: Condition
  admissionDate: string
  lastUpdate: string
  status: 'active' | 'discharged' | 'deceased'
}

export interface VitalSigns {
  timestamp: string
  heartRate: number
  respiratoryRate: number
  bloodPressureSystolic: number
  bloodPressureDiastolic: number
  map: number
  spO2: number
  temperature: number
}

export interface LabValues {
  timestamp: string
  lactate: number
  creatinine: number
  wbc: number
  sodium: number
  potassium: number
  hemoglobin?: number
  platelets?: number
  bilirubin?: number
}

export interface Intervention {
  id: string
  type: 'iv_fluids' | 'vasopressor' | 'diuretic' | 'oxygen' | 'antibiotic' | 'other'
  name: string
  dose: string
  unit: string
  startTime: string
  endTime?: string
  isActive: boolean
}

export interface RiskPrediction {
  timestamp: string
  horizon6h: number
  horizon12h: number
  horizon24h: number
  horizon48h: number
  confidence6h: number
  confidence12h: number
  confidence24h: number
  confidence48h: number
}

export interface TrajectoryPoint {
  hour: number
  heartRate: number
  heartRateLower: number
  heartRateUpper: number
  map: number
  mapLower: number
  mapUpper: number
  lactate: number
  lactateLower: number
  lactateUpper: number
  spO2: number
  spO2Lower: number
  spO2Upper: number
  risk: number
  riskLower: number
  riskUpper: number
}

export interface FeatureImportance {
  feature: string
  importance: number
  description: string
}

export interface SimulationInput {
  interventionType: 'iv_fluids' | 'vasopressor' | 'diuretic' | 'oxygen' | 'combination'
  timing: number
  dose: number
  duration?: number
  drug?: string
  frequency?: string
}

export interface SimulationResult {
  id: string
  timestamp: string
  input: SimulationInput
  currentRisk: {
    horizon6h: number
    horizon12h: number
    horizon24h: number
    horizon48h: number
  }
  simulatedRisk: {
    horizon6h: number
    horizon12h: number
    horizon24h: number
    horizon48h: number
  }
  confidence: number
  insight: string
}

export interface Alert {
  id: string
  patientId: string
  patientName: string
  bed: string
  condition: Condition
  riskLevel: RiskLevel
  message: string
  timestamp: string
  acknowledged: boolean
}

export interface ModelMetrics {
  auroc: number
  aurocTrend: number
  brierScore: number
  brierTrend: number
  ece: number
  nna: number
  isCalibrated: boolean
}

export interface TimelineEvent {
  id: string
  timestamp: string
  type: 'intervention' | 'lab' | 'procedure' | 'alert' | 'admission' | 'diagnosis'
  title: string
  description: string
  icon?: string
}

export interface PatientDetail extends Patient {
  vitals: VitalSigns
  labs: LabValues
  interventions: Intervention[]
  riskPrediction: RiskPrediction
  trajectory: TrajectoryPoint[]
  featureImportance: FeatureImportance[]
  timeline: TimelineEvent[]
  simulations: SimulationResult[]
}
