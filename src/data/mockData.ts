import type {
  Patient,
  PatientDetail,
  Alert,
  VitalSigns,
  LabValues,
  Intervention,
  RiskPrediction,
  TrajectoryPoint,
  FeatureImportance,
  TimelineEvent,
  SimulationResult,
  ModelMetrics,
} from '../types'

// Generate trajectory data for 48 hours
function generateTrajectory(): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = []
  let baseHR = 85
  let baseMAP = 72
  let baseLactate = 2.1
  let baseSpO2 = 95
  let baseRisk = 42

  for (let hour = 0; hour <= 48; hour++) {
    const noise = () => (Math.random() - 0.5) * 2
    const hrVariation = Math.sin(hour / 6) * 5 + noise() * 3
    const mapVariation = Math.cos(hour / 8) * 4 + noise() * 2
    const lactateVariation = -hour * 0.02 + noise() * 0.3
    const spO2Variation = noise() * 1
    const riskVariation = -hour * 0.4 + noise() * 3

    const hr = Math.max(60, Math.min(120, baseHR + hrVariation))
    const map = Math.max(55, Math.min(95, baseMAP + mapVariation))
    const lactate = Math.max(0.5, Math.min(6, baseLactate + lactateVariation))
    const spO2 = Math.max(88, Math.min(100, baseSpO2 + spO2Variation))
    const risk = Math.max(5, Math.min(85, baseRisk + riskVariation))

    points.push({
      hour,
      heartRate: Math.round(hr),
      heartRateLower: Math.round(hr - 8),
      heartRateUpper: Math.round(hr + 8),
      map: Math.round(map),
      mapLower: Math.round(map - 5),
      mapUpper: Math.round(map + 5),
      lactate: Number(lactate.toFixed(1)),
      lactateLower: Number((lactate - 0.4).toFixed(1)),
      lactateUpper: Number((lactate + 0.4).toFixed(1)),
      spO2: Math.round(spO2),
      spO2Lower: Math.round(spO2 - 2),
      spO2Upper: Math.round(spO2 + 1),
      risk: Math.round(risk),
      riskLower: Math.round(risk - 6),
      riskUpper: Math.round(risk + 6),
    })
  }
  return points
}

export const mockPatients: Patient[] = [
  {
    id: 'P001',
    mrn: 'MRN7834521',
    name: 'John Martinez',
    age: 67,
    sex: 'M',
    bed: 'ICU-1A',
    condition: 'sepsis',
    admissionDate: '2024-01-08T14:30:00Z',
    lastUpdate: new Date(Date.now() - 2 * 60000).toISOString(),
    status: 'active',
  },
  {
    id: 'P002',
    mrn: 'MRN9123456',
    name: 'Sarah Johnson',
    age: 72,
    sex: 'F',
    bed: 'ICU-1B',
    condition: 'adhf',
    admissionDate: '2024-01-07T09:15:00Z',
    lastUpdate: new Date(Date.now() - 5 * 60000).toISOString(),
    status: 'active',
  },
  {
    id: 'P003',
    mrn: 'MRN5567890',
    name: 'Robert Chen',
    age: 58,
    sex: 'M',
    bed: 'ICU-2A',
    condition: 'sepsis',
    admissionDate: '2024-01-09T22:45:00Z',
    lastUpdate: new Date(Date.now() - 1 * 60000).toISOString(),
    status: 'active',
  },
  {
    id: 'P004',
    mrn: 'MRN3345678',
    name: 'Maria Garcia',
    age: 81,
    sex: 'F',
    bed: 'ICU-2B',
    condition: 'adhf',
    admissionDate: '2024-01-06T16:20:00Z',
    lastUpdate: new Date(Date.now() - 8 * 60000).toISOString(),
    status: 'active',
  },
  {
    id: 'P005',
    mrn: 'MRN8901234',
    name: 'James Wilson',
    age: 45,
    sex: 'M',
    bed: 'ICU-3A',
    condition: 'sepsis',
    admissionDate: '2024-01-10T03:10:00Z',
    lastUpdate: new Date(Date.now() - 3 * 60000).toISOString(),
    status: 'active',
  },
  {
    id: 'P006',
    mrn: 'MRN2234567',
    name: 'Emily Davis',
    age: 63,
    sex: 'F',
    bed: 'ICU-3B',
    condition: 'adhf',
    admissionDate: '2024-01-08T11:00:00Z',
    lastUpdate: new Date(Date.now() - 12 * 60000).toISOString(),
    status: 'active',
  },
]

export const mockAlerts: Alert[] = [
  {
    id: 'A001',
    patientId: 'P003',
    patientName: 'Robert Chen',
    bed: 'ICU-2A',
    condition: 'sepsis',
    riskLevel: 'critical',
    message: 'Deterioration risk exceeded 60% threshold',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    acknowledged: false,
  },
  {
    id: 'A002',
    patientId: 'P001',
    patientName: 'John Martinez',
    bed: 'ICU-1A',
    condition: 'sepsis',
    riskLevel: 'high',
    message: 'Lactate trending upward - 2.8 mmol/L',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    acknowledged: false,
  },
  {
    id: 'A003',
    patientId: 'P004',
    patientName: 'Maria Garcia',
    bed: 'ICU-2B',
    condition: 'adhf',
    riskLevel: 'high',
    message: 'MAP dropped below 65 mmHg',
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
    acknowledged: true,
  },
]

export const mockVitals: Record<string, VitalSigns> = {
  P001: {
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    heartRate: 85,
    respiratoryRate: 18,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    map: 72,
    spO2: 95,
    temperature: 37.2,
  },
  P002: {
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    heartRate: 92,
    respiratoryRate: 22,
    bloodPressureSystolic: 108,
    bloodPressureDiastolic: 68,
    map: 81,
    spO2: 93,
    temperature: 36.8,
  },
  P003: {
    timestamp: new Date(Date.now() - 1 * 60000).toISOString(),
    heartRate: 108,
    respiratoryRate: 26,
    bloodPressureSystolic: 95,
    bloodPressureDiastolic: 58,
    map: 62,
    spO2: 91,
    temperature: 38.9,
  },
  P004: {
    timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
    heartRate: 78,
    respiratoryRate: 20,
    bloodPressureSystolic: 135,
    bloodPressureDiastolic: 85,
    map: 102,
    spO2: 94,
    temperature: 36.5,
  },
  P005: {
    timestamp: new Date(Date.now() - 3 * 60000).toISOString(),
    heartRate: 95,
    respiratoryRate: 24,
    bloodPressureSystolic: 102,
    bloodPressureDiastolic: 62,
    map: 68,
    spO2: 92,
    temperature: 38.4,
  },
  P006: {
    timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
    heartRate: 72,
    respiratoryRate: 16,
    bloodPressureSystolic: 128,
    bloodPressureDiastolic: 78,
    map: 95,
    spO2: 96,
    temperature: 36.9,
  },
}

export const mockLabs: Record<string, LabValues> = {
  P001: {
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    lactate: 2.3,
    creatinine: 1.1,
    wbc: 14.2,
    sodium: 138,
    potassium: 4.2,
    hemoglobin: 11.5,
    platelets: 185,
  },
  P002: {
    timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
    lactate: 1.8,
    creatinine: 1.4,
    wbc: 9.8,
    sodium: 141,
    potassium: 4.8,
    hemoglobin: 10.2,
    platelets: 210,
  },
  P003: {
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    lactate: 4.2,
    creatinine: 2.1,
    wbc: 18.5,
    sodium: 135,
    potassium: 5.1,
    hemoglobin: 9.8,
    platelets: 142,
  },
  P004: {
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    lactate: 1.5,
    creatinine: 1.8,
    wbc: 8.2,
    sodium: 139,
    potassium: 4.5,
    hemoglobin: 10.8,
    platelets: 195,
  },
  P005: {
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    lactate: 3.1,
    creatinine: 1.6,
    wbc: 16.2,
    sodium: 136,
    potassium: 4.9,
    hemoglobin: 11.2,
    platelets: 168,
  },
  P006: {
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
    lactate: 1.2,
    creatinine: 1.2,
    wbc: 7.5,
    sodium: 140,
    potassium: 4.1,
    hemoglobin: 12.1,
    platelets: 225,
  },
}

export const mockRiskPredictions: Record<string, RiskPrediction> = {
  P001: {
    timestamp: new Date().toISOString(),
    horizon6h: 42,
    horizon12h: 35,
    horizon24h: 28,
    horizon48h: 22,
    confidence6h: 5,
    confidence12h: 6,
    confidence24h: 7,
    confidence48h: 9,
  },
  P002: {
    timestamp: new Date().toISOString(),
    horizon6h: 28,
    horizon12h: 25,
    horizon24h: 22,
    horizon48h: 18,
    confidence6h: 4,
    confidence12h: 5,
    confidence24h: 6,
    confidence48h: 8,
  },
  P003: {
    timestamp: new Date().toISOString(),
    horizon6h: 68,
    horizon12h: 62,
    horizon24h: 55,
    horizon48h: 48,
    confidence6h: 6,
    confidence12h: 7,
    confidence24h: 8,
    confidence48h: 10,
  },
  P004: {
    timestamp: new Date().toISOString(),
    horizon6h: 35,
    horizon12h: 32,
    horizon24h: 28,
    horizon48h: 24,
    confidence6h: 4,
    confidence12h: 5,
    confidence24h: 6,
    confidence48h: 7,
  },
  P005: {
    timestamp: new Date().toISOString(),
    horizon6h: 52,
    horizon12h: 48,
    horizon24h: 42,
    horizon48h: 35,
    confidence6h: 5,
    confidence12h: 6,
    confidence24h: 7,
    confidence48h: 9,
  },
  P006: {
    timestamp: new Date().toISOString(),
    horizon6h: 15,
    horizon12h: 12,
    horizon24h: 10,
    horizon48h: 8,
    confidence6h: 3,
    confidence12h: 4,
    confidence24h: 5,
    confidence48h: 6,
  },
}

export const mockInterventions: Record<string, Intervention[]> = {
  P001: [
    {
      id: 'I001',
      type: 'iv_fluids',
      name: 'Normal Saline',
      dose: '125',
      unit: 'mL/h',
      startTime: new Date(Date.now() - 6 * 3600000).toISOString(),
      isActive: true,
    },
    {
      id: 'I002',
      type: 'vasopressor',
      name: 'Norepinephrine',
      dose: '0.05',
      unit: 'µg/kg/min',
      startTime: new Date(Date.now() - 8 * 3600000).toISOString(),
      isActive: true,
    },
    {
      id: 'I003',
      type: 'oxygen',
      name: 'O₂ Therapy',
      dose: '4',
      unit: 'L/min',
      startTime: new Date(Date.now() - 10 * 3600000).toISOString(),
      isActive: true,
    },
  ],
  P003: [
    {
      id: 'I004',
      type: 'iv_fluids',
      name: 'Lactated Ringer',
      dose: '200',
      unit: 'mL/h',
      startTime: new Date(Date.now() - 4 * 3600000).toISOString(),
      isActive: true,
    },
    {
      id: 'I005',
      type: 'vasopressor',
      name: 'Norepinephrine',
      dose: '0.12',
      unit: 'µg/kg/min',
      startTime: new Date(Date.now() - 3 * 3600000).toISOString(),
      isActive: true,
    },
    {
      id: 'I006',
      type: 'antibiotic',
      name: 'Piperacillin-Tazobactam',
      dose: '4.5',
      unit: 'g q6h',
      startTime: new Date(Date.now() - 5 * 3600000).toISOString(),
      isActive: true,
    },
  ],
}

export const mockFeatureImportance: FeatureImportance[] = [
  { feature: 'Lactate trend', importance: 23, description: 'Rising lactate levels indicate tissue hypoperfusion' },
  { feature: 'MAP decline', importance: 18, description: 'Decreasing mean arterial pressure suggests hemodynamic instability' },
  { feature: 'Fluid balance', importance: 14, description: 'Positive fluid balance may indicate fluid overload' },
  { feature: 'Vasopressor dose', importance: 12, description: 'Higher vasopressor requirements suggest worsening shock' },
  { feature: 'Heart rate variability', importance: 10, description: 'Reduced HRV associated with autonomic dysfunction' },
  { feature: 'Respiratory rate', importance: 9, description: 'Tachypnea may indicate respiratory compensation' },
  { feature: 'Temperature trend', importance: 8, description: 'Fever or hypothermia associated with infection severity' },
  { feature: 'WBC count', importance: 6, description: 'Leukocytosis or leukopenia indicates immune response' },
]

export const mockTimeline: TimelineEvent[] = [
  {
    id: 'T001',
    timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
    type: 'admission',
    title: 'ICU Admission',
    description: 'Patient admitted to ICU-1A from Emergency Department',
  },
  {
    id: 'T002',
    timestamp: new Date(Date.now() - 47 * 3600000).toISOString(),
    type: 'diagnosis',
    title: 'Sepsis Diagnosed',
    description: 'Sepsis-3 criteria met. Source: Pneumonia',
  },
  {
    id: 'T003',
    timestamp: new Date(Date.now() - 46 * 3600000).toISOString(),
    type: 'intervention',
    title: 'Antibiotics Started',
    description: 'Broad-spectrum antibiotics initiated',
  },
  {
    id: 'T004',
    timestamp: new Date(Date.now() - 40 * 3600000).toISOString(),
    type: 'lab',
    title: 'Blood Culture Drawn',
    description: 'Cultures sent for gram stain and sensitivity',
  },
  {
    id: 'T005',
    timestamp: new Date(Date.now() - 32 * 3600000).toISOString(),
    type: 'intervention',
    title: 'Vasopressors Initiated',
    description: 'Norepinephrine started at 0.05 µg/kg/min',
  },
  {
    id: 'T006',
    timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
    type: 'alert',
    title: 'Risk Alert Triggered',
    description: '24h deterioration risk exceeded 40%',
  },
  {
    id: 'T007',
    timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
    type: 'procedure',
    title: 'Central Line Placed',
    description: 'Right internal jugular triple-lumen catheter',
  },
  {
    id: 'T008',
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    type: 'lab',
    title: 'Labs Drawn',
    description: 'Lactate: 2.3, Creatinine: 1.1, WBC: 14.2',
  },
]

export const mockSimulations: SimulationResult[] = [
  {
    id: 'S001',
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    input: {
      interventionType: 'iv_fluids',
      timing: 0,
      dose: 200,
      duration: 6,
    },
    currentRisk: { horizon6h: 42, horizon12h: 35, horizon24h: 28, horizon48h: 22 },
    simulatedRisk: { horizon6h: 38, horizon12h: 28, horizon24h: 22, horizon48h: 18 },
    confidence: 6,
    insight: 'Early fluid administration shows potential to reduce 24h deterioration risk by 6%. This aligns with sepsis resuscitation guidelines. Consider discussing with attending physician.',
  },
  {
    id: 'S002',
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
    input: {
      interventionType: 'vasopressor',
      timing: 2,
      dose: 0.08,
      drug: 'Norepinephrine',
    },
    currentRisk: { horizon6h: 45, horizon12h: 38, horizon24h: 32, horizon48h: 26 },
    simulatedRisk: { horizon6h: 40, horizon12h: 32, horizon24h: 26, horizon48h: 21 },
    confidence: 7,
    insight: 'Increasing vasopressor support may help maintain adequate perfusion pressure. Monitor for signs of peripheral vasoconstriction.',
  },
]

export function getPatientDetail(patientId: string): PatientDetail | null {
  const patient = mockPatients.find(p => p.id === patientId)
  if (!patient) return null

  return {
    ...patient,
    vitals: mockVitals[patientId] || mockVitals.P001,
    labs: mockLabs[patientId] || mockLabs.P001,
    interventions: mockInterventions[patientId] || [],
    riskPrediction: mockRiskPredictions[patientId] || mockRiskPredictions.P001,
    trajectory: generateTrajectory(),
    featureImportance: mockFeatureImportance,
    timeline: mockTimeline,
    simulations: mockSimulations,
  }
}

// Updated to reflect ClinicalRiskNet model metrics
export const mockModelMetrics: ModelMetrics = {
  auroc: 0.865,  // Average of sepsis (0.872) and ADHF (0.858)
  aurocTrend: 0.012,
  brierScore: 0.087,  // Average of sepsis (0.082) and ADHF (0.091)
  brierTrend: -0.003,
  ece: 0.035,  // Average of sepsis (0.031) and ADHF (0.038)
  nna: 7.8,
  isCalibrated: true,
}

export const mockSystemStats = {
  totalPatients: 6,
  highRiskPatients: 2,
  modelAccuracy: 0.865,  // ClinicalRiskNet average AUROC
  avgResponseTime: 45,
}
