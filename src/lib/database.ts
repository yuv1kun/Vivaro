import { supabase } from './supabase'
import type {
  Patient,
  VitalSigns,
  LabValues,
  Intervention,
  RiskPrediction,
  FeatureImportance,
  Alert,
  TimelineEvent,
  TrajectoryPoint,
  PatientDetail,
} from '../types'

// ============================================
// PATIENTS
// ============================================
export async function getPatients(): Promise<Patient[]> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('status', 'active')
    .order('last_update', { ascending: false })

  if (error) {
    console.error('Error fetching patients:', error)
    return []
  }

  return data.map(mapPatient)
}

export async function getPatientById(id: string): Promise<Patient | null> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching patient:', error)
    return null
  }

  return mapPatient(data)
}

// ============================================
// VITAL SIGNS
// ============================================
export async function getLatestVitals(patientId: string): Promise<VitalSigns | null> {
  const { data, error } = await supabase
    .from('vital_signs')
    .select('*')
    .eq('patient_id', patientId)
    .order('timestamp', { ascending: false })
    .limit(1)
    .single()

  if (error) {
    console.error('Error fetching vitals:', error)
    return null
  }

  return mapVitalSigns(data)
}

export async function getVitalsHistory(patientId: string, hours: number = 24): Promise<VitalSigns[]> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
  
  const { data, error } = await supabase
    .from('vital_signs')
    .select('*')
    .eq('patient_id', patientId)
    .gte('timestamp', since)
    .order('timestamp', { ascending: true })

  if (error) {
    console.error('Error fetching vitals history:', error)
    return []
  }

  return data.map(mapVitalSigns)
}

// ============================================
// LAB VALUES
// ============================================
export async function getLatestLabs(patientId: string): Promise<LabValues | null> {
  const { data, error } = await supabase
    .from('lab_values')
    .select('*')
    .eq('patient_id', patientId)
    .order('timestamp', { ascending: false })
    .limit(1)
    .single()

  if (error) {
    console.error('Error fetching labs:', error)
    return null
  }

  return mapLabValues(data)
}

// ============================================
// INTERVENTIONS
// ============================================
export async function getActiveInterventions(patientId: string): Promise<Intervention[]> {
  const { data, error } = await supabase
    .from('interventions')
    .select('*')
    .eq('patient_id', patientId)
    .eq('is_active', true)
    .order('start_time', { ascending: false })

  if (error) {
    console.error('Error fetching interventions:', error)
    return []
  }

  return data.map(mapIntervention)
}

// ============================================
// RISK PREDICTIONS
// ============================================
export async function getLatestRiskPrediction(patientId: string): Promise<RiskPrediction | null> {
  const { data, error } = await supabase
    .from('risk_predictions')
    .select('*')
    .eq('patient_id', patientId)
    .order('timestamp', { ascending: false })
    .limit(1)
    .single()

  if (error) {
    console.error('Error fetching risk prediction:', error)
    return null
  }

  return mapRiskPrediction(data)
}

// ============================================
// FEATURE IMPORTANCE
// ============================================
export async function getFeatureImportance(patientId: string): Promise<FeatureImportance[]> {
  const { data, error } = await supabase
    .from('feature_importance')
    .select('*')
    .eq('patient_id', patientId)
    .order('importance', { ascending: false })

  if (error) {
    console.error('Error fetching feature importance:', error)
    return []
  }

  return data.map(mapFeatureImportance)
}

// ============================================
// ALERTS
// ============================================
export async function getAlerts(acknowledged?: boolean): Promise<Alert[]> {
  let query = supabase
    .from('alerts')
    .select(`
      *,
      patients (name, bed, condition)
    `)
    .order('timestamp', { ascending: false })

  if (acknowledged !== undefined) {
    query = query.eq('acknowledged', acknowledged)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching alerts:', error)
    return []
  }

  return data.map(mapAlert)
}

export async function acknowledgeAlert(alertId: string): Promise<boolean> {
  const { error } = await supabase
    .from('alerts')
    .update({ 
      acknowledged: true,
      acknowledged_at: new Date().toISOString()
    })
    .eq('id', alertId)

  if (error) {
    console.error('Error acknowledging alert:', error)
    return false
  }

  return true
}

// ============================================
// TIMELINE EVENTS
// ============================================
export async function getTimelineEvents(patientId: string): Promise<TimelineEvent[]> {
  const { data, error } = await supabase
    .from('timeline_events')
    .select('*')
    .eq('patient_id', patientId)
    .order('timestamp', { ascending: false })

  if (error) {
    console.error('Error fetching timeline:', error)
    return []
  }

  return data.map(mapTimelineEvent)
}

// ============================================
// TRAJECTORY PREDICTIONS
// ============================================
export async function getTrajectoryPredictions(patientId: string): Promise<TrajectoryPoint[]> {
  const { data, error } = await supabase
    .from('trajectory_predictions')
    .select('*')
    .eq('patient_id', patientId)
    .order('hour', { ascending: true })

  if (error) {
    console.error('Error fetching trajectory:', error)
    return []
  }

  return data.map(mapTrajectoryPoint)
}

// ============================================
// FULL PATIENT DETAIL
// ============================================
export async function getPatientDetail(id: string): Promise<PatientDetail | null> {
  const patient = await getPatientById(id)
  if (!patient) return null

  const [vitals, labs, interventions, riskPrediction, featureImportance, timeline, trajectory] = await Promise.all([
    getLatestVitals(id),
    getLatestLabs(id),
    getActiveInterventions(id),
    getLatestRiskPrediction(id),
    getFeatureImportance(id),
    getTimelineEvents(id),
    getTrajectoryPredictions(id),
  ])

  return {
    ...patient,
    vitals: vitals || getDefaultVitals(),
    labs: labs || getDefaultLabs(),
    interventions,
    riskPrediction: riskPrediction || getDefaultRiskPrediction(),
    trajectory,
    featureImportance,
    timeline,
    simulations: [],
  }
}

// ============================================
// PATIENTS WITH RISK (for dashboard)
// ============================================
export async function getPatientsWithRisk(): Promise<(Patient & { riskPrediction?: RiskPrediction; vitals?: VitalSigns })[]> {
  const patients = await getPatients()
  
  const patientsWithData = await Promise.all(
    patients.map(async (patient) => {
      const [riskPrediction, vitals] = await Promise.all([
        getLatestRiskPrediction(patient.id),
        getLatestVitals(patient.id),
      ])
      return {
        ...patient,
        riskPrediction: riskPrediction || undefined,
        vitals: vitals || undefined,
      }
    })
  )

  return patientsWithData
}

// ============================================
// MAPPERS (snake_case to camelCase)
// ============================================
function mapPatient(data: any): Patient {
  return {
    id: data.id,
    mrn: data.mrn,
    name: data.name,
    age: data.age,
    sex: data.sex,
    bed: data.bed,
    condition: data.condition,
    admissionDate: data.admission_date,
    lastUpdate: data.last_update,
    status: data.status,
  }
}

function mapVitalSigns(data: any): VitalSigns {
  return {
    timestamp: data.timestamp,
    heartRate: Number(data.heart_rate),
    respiratoryRate: Number(data.respiratory_rate),
    bloodPressureSystolic: Number(data.blood_pressure_systolic),
    bloodPressureDiastolic: Number(data.blood_pressure_diastolic),
    map: Number(data.map),
    spO2: Number(data.spo2),
    temperature: Number(data.temperature),
  }
}

function mapLabValues(data: any): LabValues {
  return {
    timestamp: data.timestamp,
    lactate: Number(data.lactate),
    creatinine: Number(data.creatinine),
    wbc: Number(data.wbc),
    sodium: Number(data.sodium),
    potassium: Number(data.potassium),
    hemoglobin: data.hemoglobin ? Number(data.hemoglobin) : undefined,
    platelets: data.platelets ? Number(data.platelets) : undefined,
    bilirubin: data.bilirubin ? Number(data.bilirubin) : undefined,
  }
}

function mapIntervention(data: any): Intervention {
  return {
    id: data.id,
    type: data.type,
    name: data.name,
    dose: data.dose,
    unit: data.unit,
    startTime: data.start_time,
    endTime: data.end_time,
    isActive: data.is_active,
  }
}

function mapRiskPrediction(data: any): RiskPrediction {
  return {
    timestamp: data.timestamp,
    horizon6h: Number(data.horizon_6h),
    horizon12h: Number(data.horizon_12h),
    horizon24h: Number(data.horizon_24h),
    horizon48h: Number(data.horizon_48h),
    confidence6h: Number(data.confidence_6h),
    confidence12h: Number(data.confidence_12h),
    confidence24h: Number(data.confidence_24h),
    confidence48h: Number(data.confidence_48h),
  }
}

function mapFeatureImportance(data: any): FeatureImportance {
  return {
    feature: data.feature,
    importance: Number(data.importance),
    description: data.description || '',
  }
}

function mapAlert(data: any): Alert {
  return {
    id: data.id,
    patientId: data.patient_id,
    patientName: data.patients?.name || 'Unknown',
    bed: data.patients?.bed || '',
    condition: data.patients?.condition || 'sepsis',
    riskLevel: data.risk_level,
    message: data.message,
    timestamp: data.timestamp,
    acknowledged: data.acknowledged,
  }
}

function mapTimelineEvent(data: any): TimelineEvent {
  return {
    id: data.id,
    timestamp: data.timestamp,
    type: data.type,
    title: data.title,
    description: data.description || '',
    icon: data.icon,
  }
}

function mapTrajectoryPoint(data: any): TrajectoryPoint {
  return {
    hour: data.hour,
    heartRate: Number(data.heart_rate),
    heartRateLower: Number(data.heart_rate_lower),
    heartRateUpper: Number(data.heart_rate_upper),
    map: Number(data.map),
    mapLower: Number(data.map_lower),
    mapUpper: Number(data.map_upper),
    lactate: Number(data.lactate),
    lactateLower: Number(data.lactate_lower),
    lactateUpper: Number(data.lactate_upper),
    spO2: Number(data.spo2),
    spO2Lower: Number(data.spo2_lower),
    spO2Upper: Number(data.spo2_upper),
    risk: Number(data.risk),
    riskLower: Number(data.risk_lower),
    riskUpper: Number(data.risk_upper),
  }
}

// ============================================
// DEFAULT VALUES
// ============================================
function getDefaultVitals(): VitalSigns {
  return {
    timestamp: new Date().toISOString(),
    heartRate: 0,
    respiratoryRate: 0,
    bloodPressureSystolic: 0,
    bloodPressureDiastolic: 0,
    map: 0,
    spO2: 0,
    temperature: 0,
  }
}

function getDefaultLabs(): LabValues {
  return {
    timestamp: new Date().toISOString(),
    lactate: 0,
    creatinine: 0,
    wbc: 0,
    sodium: 0,
    potassium: 0,
  }
}

function getDefaultRiskPrediction(): RiskPrediction {
  return {
    timestamp: new Date().toISOString(),
    horizon6h: 0,
    horizon12h: 0,
    horizon24h: 0,
    horizon48h: 0,
    confidence6h: 0,
    confidence12h: 0,
    confidence24h: 0,
    confidence48h: 0,
  }
}
