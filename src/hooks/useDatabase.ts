import { useState, useEffect, useCallback } from 'react'
import * as db from '../lib/database'
import type {
  Patient,
  Alert,
  RiskPrediction,
  VitalSigns,
  PatientDetail,
} from '../types'

// ============================================
// PATIENTS HOOK
// ============================================
export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPatients = useCallback(async () => {
    setLoading(true)
    try {
      const data = await db.getPatients()
      setPatients(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch patients')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPatients()
  }, [fetchPatients])

  return { patients, loading, error, refetch: fetchPatients }
}

// ============================================
// PATIENTS WITH RISK HOOK (for Dashboard)
// ============================================
export function usePatientsWithRisk() {
  const [patients, setPatients] = useState<(Patient & { riskPrediction?: RiskPrediction; vitals?: VitalSigns })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPatients = useCallback(async () => {
    setLoading(true)
    try {
      const data = await db.getPatientsWithRisk()
      setPatients(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch patients')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPatients()
  }, [fetchPatients])

  return { patients, loading, error, refetch: fetchPatients }
}

// ============================================
// ALERTS HOOK
// ============================================
export function useAlerts(acknowledged?: boolean) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAlerts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await db.getAlerts(acknowledged)
      setAlerts(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch alerts')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [acknowledged])

  const acknowledgeAlert = useCallback(async (alertId: string) => {
    const success = await db.acknowledgeAlert(alertId)
    if (success) {
      setAlerts(prev => prev.map(a => 
        a.id === alertId ? { ...a, acknowledged: true } : a
      ))
    }
    return success
  }, [])

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  return { alerts, loading, error, refetch: fetchAlerts, acknowledgeAlert }
}

// ============================================
// PATIENT DETAIL HOOK
// ============================================
export function usePatientDetail(patientId: string | undefined) {
  const [patient, setPatient] = useState<PatientDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPatient = useCallback(async () => {
    if (!patientId) {
      setPatient(null)
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const data = await db.getPatientDetail(patientId)
      setPatient(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch patient details')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [patientId])

  useEffect(() => {
    fetchPatient()
  }, [fetchPatient])

  return { patient, loading, error, refetch: fetchPatient }
}

// ============================================
// DASHBOARD STATS HOOK
// ============================================
export function useDashboardStats() {
  const { patients, loading: patientsLoading } = usePatientsWithRisk()
  const { alerts, loading: alertsLoading } = useAlerts()

  const stats = {
    totalPatients: patients.length,
    criticalPatients: patients.filter(p => {
      const risk = p.riskPrediction?.horizon6h || 0
      return risk >= 0.6
    }).length,
    highRiskPatients: patients.filter(p => {
      const risk = p.riskPrediction?.horizon6h || 0
      return risk >= 0.4 && risk < 0.6
    }).length,
    activeAlerts: alerts.filter(a => !a.acknowledged).length,
    sepsisPatients: patients.filter(p => p.condition === 'sepsis').length,
    adhfPatients: patients.filter(p => p.condition === 'adhf').length,
  }

  return {
    stats,
    patients,
    alerts,
    loading: patientsLoading || alertsLoading,
  }
}
