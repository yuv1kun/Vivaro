import { useState, useCallback } from 'react'
import type { VitalSigns, LabValues, RiskPrediction, Condition } from '../types'
import { generateRiskPrediction, isMLServiceConfigured, getModelInfo } from '../lib/mlService'

interface UseMLPredictionOptions {
  patientId: string
  condition: Condition
  age: number
  sex: 'M' | 'F'
}

interface UseMLPredictionReturn {
  prediction: RiskPrediction | null
  loading: boolean
  error: string | null
  isConfigured: boolean
  modelInfo: { modelId: string; provider: string }
  generatePrediction: (vitals: VitalSigns, labs: LabValues) => Promise<RiskPrediction | null>
  clearError: () => void
}

export function useMLPrediction(options: UseMLPredictionOptions): UseMLPredictionReturn {
  const [prediction, setPrediction] = useState<RiskPrediction | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generatePrediction = useCallback(
    async (vitals: VitalSigns, labs: LabValues): Promise<RiskPrediction | null> => {
      setLoading(true)
      setError(null)

      try {
        const result = await generateRiskPrediction({
          patientId: options.patientId,
          condition: options.condition,
          vitals,
          labs,
          age: options.age,
          sex: options.sex,
        })

        setPrediction(result)
        return result
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to generate prediction'
        setError(errorMessage)
        return null
      } finally {
        setLoading(false)
      }
    },
    [options.patientId, options.condition, options.age, options.sex]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    prediction,
    loading,
    error,
    isConfigured: isMLServiceConfigured(),
    modelInfo: getModelInfo(),
    generatePrediction,
    clearError,
  }
}

/**
 * Hook for batch predictions across multiple patients
 */
export function useMLBatchPrediction() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState({ current: 0, total: 0 })

  const generateBatchPredictions = useCallback(
    async (
      patients: Array<{
        patientId: string
        condition: Condition
        age: number
        sex: 'M' | 'F'
        vitals: VitalSigns
        labs: LabValues
      }>
    ): Promise<Map<string, RiskPrediction>> => {
      setLoading(true)
      setError(null)
      setProgress({ current: 0, total: patients.length })

      const results = new Map<string, RiskPrediction>()

      try {
        for (let i = 0; i < patients.length; i++) {
          const patient = patients[i]
          const prediction = await generateRiskPrediction({
            patientId: patient.patientId,
            condition: patient.condition,
            vitals: patient.vitals,
            labs: patient.labs,
            age: patient.age,
            sex: patient.sex,
          })
          results.set(patient.patientId, prediction)
          setProgress({ current: i + 1, total: patients.length })
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Batch prediction failed'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }

      return results
    },
    []
  )

  return {
    loading,
    error,
    progress,
    isConfigured: isMLServiceConfigured(),
    generateBatchPredictions,
  }
}
