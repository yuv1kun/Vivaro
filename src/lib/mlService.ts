import type { VitalSigns, LabValues, RiskPrediction, Condition } from '../types'
import {
  predictRisk,
  initializeModel,
  isModelReady,
  getModelInfo as getClinicalModelInfo,
  getMetricsForCondition,
  getFeatureImportanceForCondition,
  MODEL_METRICS,
  FEATURE_IMPORTANCE,
} from './clinicalMLModel'

// Re-export model metrics and feature importance for use in analytics page
export { MODEL_METRICS, FEATURE_IMPORTANCE, getMetricsForCondition, getFeatureImportanceForCondition }

interface MLPredictionInput {
  patientId: string
  condition: Condition
  vitals: VitalSigns
  labs: LabValues
  age: number
  sex: 'M' | 'F'
}

/**
 * Generates risk predictions using the clinical ML model (TensorFlow.js neural network)
 */
export async function generateRiskPrediction(input: MLPredictionInput): Promise<RiskPrediction> {
  try {
    // Initialize model if not already done
    if (!isModelReady()) {
      await initializeModel()
    }
    
    // Run prediction using the clinical ML model
    const prediction = await predictRisk(
      input.vitals,
      input.labs,
      input.age,
      input.sex,
      input.condition
    )
    
    return prediction
  } catch (error) {
    console.error('ML prediction failed:', error)
    // Fallback to rule-based prediction if model fails
    return calculateFallbackPrediction(input)
  }
}

/**
 * Fallback rule-based prediction when ML model is unavailable
 * Uses clinical scoring systems (SOFA-inspired for sepsis, ADHF criteria)
 */
function calculateFallbackPrediction(input: MLPredictionInput): RiskPrediction {
  let baseRisk = 0
  
  // Vital signs risk factors
  if (input.vitals.heartRate > 100) baseRisk += 0.1
  if (input.vitals.heartRate > 120) baseRisk += 0.15
  if (input.vitals.respiratoryRate > 22) baseRisk += 0.1
  if (input.vitals.map < 65) baseRisk += 0.2
  if (input.vitals.spO2 < 94) baseRisk += 0.15
  if (input.vitals.temperature > 38.3 || input.vitals.temperature < 36) baseRisk += 0.1
  
  // Lab values risk factors
  if (input.labs.lactate > 2) baseRisk += 0.15
  if (input.labs.lactate > 4) baseRisk += 0.2
  if (input.labs.creatinine > 2) baseRisk += 0.1
  if (input.labs.wbc > 12 || input.labs.wbc < 4) baseRisk += 0.1
  
  // Age factor
  if (input.age > 65) baseRisk += 0.05
  if (input.age > 80) baseRisk += 0.1
  
  // Condition-specific adjustments
  if (input.condition === 'sepsis') {
    if (input.labs.lactate > 2 && input.vitals.map < 65) baseRisk += 0.15
  } else if (input.condition === 'adhf') {
    if (input.vitals.respiratoryRate > 24 && input.vitals.spO2 < 92) baseRisk += 0.15
  }
  
  // Clamp base risk
  baseRisk = Math.max(0, Math.min(0.95, baseRisk))
  
  // Risk typically decreases over longer horizons (with treatment)
  return {
    timestamp: new Date().toISOString(),
    horizon6h: baseRisk,
    horizon12h: baseRisk * 0.85,
    horizon24h: baseRisk * 0.70,
    horizon48h: baseRisk * 0.55,
    confidence6h: 0.75,
    confidence12h: 0.70,
    confidence24h: 0.65,
    confidence48h: 0.60,
  }
}

/**
 * Batch prediction for multiple patients
 */
export async function generateBatchPredictions(
  inputs: MLPredictionInput[]
): Promise<Map<string, RiskPrediction>> {
  const results = new Map<string, RiskPrediction>()
  
  // Initialize model once before batch processing
  if (!isModelReady()) {
    await initializeModel()
  }
  
  // Process predictions
  for (const input of inputs) {
    const prediction = await generateRiskPrediction(input)
    results.set(input.patientId, prediction)
  }
  
  return results
}

/**
 * Check if ML service is available (always true for local TensorFlow.js model)
 */
export function isMLServiceConfigured(): boolean {
  return true
}

/**
 * Get the current model being used
 */
export function getModelInfo(): { modelId: string; provider: string } {
  const info = getClinicalModelInfo()
  return {
    modelId: info.name,
    provider: 'TensorFlow.js (Local)',
  }
}
