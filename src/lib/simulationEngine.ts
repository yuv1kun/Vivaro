import type { VitalSigns, LabValues, Condition } from '../types'
import { predictRisk, initializeModel, isModelReady } from './clinicalMLModel'

// ─── Intervention Effect Profiles ───────────────────────────────────────────
// Based on published clinical guidelines:
// - Surviving Sepsis Campaign (SSC) 2021
// - ACC/AHA Heart Failure Guidelines 2022
// - BTS Oxygen Guidelines 2017

interface FeatureEffect {
  feature: keyof VitalSigns | keyof LabValues
  min: number
  max: number
}

interface InterventionProfile {
  label: string
  standardDose: number
  doseUnit: string
  onsetHours: number
  evidenceStrength: number // 0-1
  effects: FeatureEffect[]
  guideline: string
}

const INTERVENTION_PROFILES: Record<string, InterventionProfile> = {
  iv_fluids: {
    label: 'IV Fluid Resuscitation',
    standardDose: 200,
    doseUnit: 'mL/h',
    onsetHours: 2,
    evidenceStrength: 0.85,
    effects: [
      { feature: 'map', min: 5, max: 12 },
      { feature: 'heartRate', min: -10, max: -5 },
      { feature: 'lactate', min: -1.0, max: -0.3 },
      { feature: 'spO2', min: 0, max: 1 },
    ],
    guideline: 'Surviving Sepsis Campaign early resuscitation targets',
  },
  vasopressor: {
    label: 'Vasopressor Therapy',
    standardDose: 100, // 0.1 µg/kg/min mapped to dose slider as 100
    doseUnit: 'µg/kg/min',
    onsetHours: 1,
    evidenceStrength: 0.80,
    effects: [
      { feature: 'map', min: 10, max: 20 },
      { feature: 'heartRate', min: 0, max: 5 },
      { feature: 'lactate', min: -0.5, max: -0.2 },
    ],
    guideline: 'Sepsis-3 guidelines — target MAP ≥ 65 mmHg',
  },
  diuretic: {
    label: 'Diuretic Therapy',
    standardDose: 40,
    doseUnit: 'mg',
    onsetHours: 1.5,
    evidenceStrength: 0.78,
    effects: [
      { feature: 'respiratoryRate', min: -4, max: -2 },
      { feature: 'spO2', min: 2, max: 4 },
      { feature: 'sodium', min: -3, max: -1 },
      { feature: 'potassium', min: -0.5, max: -0.3 },
      { feature: 'creatinine', min: 0.1, max: 0.3 },
    ],
    guideline: 'ACC/AHA Heart Failure management guidelines',
  },
  oxygen: {
    label: 'Oxygen Therapy',
    standardDose: 4, // 4 L/min
    doseUnit: 'L/min',
    onsetHours: 0.5,
    evidenceStrength: 0.90,
    effects: [
      { feature: 'spO2', min: 3, max: 6 },
      { feature: 'respiratoryRate', min: -3, max: -2 },
    ],
    guideline: 'BTS Oxygen Guidelines — target SpO₂ 94-98%',
  },
}

// Physiological bounds to clamp modified features
const PHYSIOLOGICAL_BOUNDS: Record<string, { min: number; max: number }> = {
  heartRate: { min: 40, max: 180 },
  respiratoryRate: { min: 8, max: 40 },
  map: { min: 40, max: 130 },
  spO2: { min: 70, max: 100 },
  temperature: { min: 34, max: 41 },
  lactate: { min: 0.5, max: 15 },
  creatinine: { min: 0.3, max: 10 },
  wbc: { min: 1, max: 40 },
  sodium: { min: 120, max: 160 },
  potassium: { min: 2.5, max: 7 },
}

// ─── Simulation Input & Result Types ────────────────────────────────────────

export interface SimulationInput {
  interventionType: string
  timing: number
  dose: number
  duration: number
}

export interface FeatureChange {
  feature: string
  original: number
  modified: number
  delta: number
  unit: string
}

export interface SimulationOutput {
  currentRisk: { horizon6h: number; horizon12h: number; horizon24h: number; horizon48h: number }
  simulatedRisk: { horizon6h: number; horizon12h: number; horizon24h: number; horizon48h: number }
  featureChanges: FeatureChange[]
  insight: string
  confidence: number
  guideline: string
}

// ─── Feature Units ──────────────────────────────────────────────────────────

const FEATURE_UNITS: Record<string, string> = {
  heartRate: 'bpm',
  respiratoryRate: '/min',
  map: 'mmHg',
  spO2: '%',
  temperature: '°C',
  lactate: 'mmol/L',
  creatinine: 'mg/dL',
  wbc: 'K/µL',
  sodium: 'mEq/L',
  potassium: 'mEq/L',
}

const FEATURE_LABELS: Record<string, string> = {
  heartRate: 'Heart Rate',
  respiratoryRate: 'Resp Rate',
  map: 'MAP',
  spO2: 'SpO₂',
  temperature: 'Temperature',
  lactate: 'Lactate',
  creatinine: 'Creatinine',
  wbc: 'WBC',
  sodium: 'Sodium',
  potassium: 'Potassium',
}

// ─── Core Simulation Logic ──────────────────────────────────────────────────

function computeScaledEffects(
  profile: InterventionProfile,
  input: SimulationInput
): Map<string, number> {
  const effects = new Map<string, number>()

  // Dose factor: ratio of user dose to standard dose, clamped [0.3, 2.5]
  const doseFactor = Math.max(0.3, Math.min(2.5, input.dose / profile.standardDose))

  // Duration factor: how long relative to onset time, clamped [0.5, 1.5]
  const durationFactor = Math.max(0.5, Math.min(1.5, input.duration / profile.onsetHours))

  // Timing decay: later start reduces effect on early horizons
  // For the overall effect, we use a moderate decay
  const timingDecay = Math.exp(-0.05 * input.timing)

  for (const effect of profile.effects) {
    // Use midpoint of the effect range as base
    const baseMagnitude = (effect.min + effect.max) / 2
    const scaledEffect = baseMagnitude * doseFactor * durationFactor * timingDecay
    effects.set(effect.feature as string, scaledEffect)
  }

  return effects
}

function applyEffectsToVitals(vitals: VitalSigns, effects: Map<string, number>): VitalSigns {
  const modified = { ...vitals }
  const modRecord = modified as unknown as Record<string, number | string>

  for (const [feature, delta] of effects) {
    if (feature in modified && feature !== 'timestamp') {
      const currentValue = modRecord[feature]
      if (typeof currentValue === 'number') {
        const bounds = PHYSIOLOGICAL_BOUNDS[feature]
        let newValue = currentValue + delta
        if (bounds) {
          newValue = Math.max(bounds.min, Math.min(bounds.max, newValue))
        }
        modRecord[feature] = Math.round(newValue * 100) / 100
      }
    }
  }

  return modified
}

function applyEffectsToLabs(labs: LabValues, effects: Map<string, number>): LabValues {
  const modified = { ...labs }
  const modRecord = modified as unknown as Record<string, number | string>

  for (const [feature, delta] of effects) {
    if (feature in modified && feature !== 'timestamp') {
      const currentValue = modRecord[feature]
      if (typeof currentValue === 'number') {
        const bounds = PHYSIOLOGICAL_BOUNDS[feature]
        let newValue = currentValue + delta
        if (bounds) {
          newValue = Math.max(bounds.min, Math.min(bounds.max, newValue))
        }
        modRecord[feature] = Math.round(newValue * 100) / 100
      }
    }
  }

  return modified
}

function buildFeatureChanges(
  vitals: VitalSigns,
  labs: LabValues,
  modifiedVitals: VitalSigns,
  modifiedLabs: LabValues,
  effects: Map<string, number>
): FeatureChange[] {
  const changes: FeatureChange[] = []

  for (const feature of effects.keys()) {
    let original: number
    let modified: number

    if (feature in vitals && feature !== 'timestamp') {
      original = (vitals as unknown as Record<string, number>)[feature]
      modified = (modifiedVitals as unknown as Record<string, number>)[feature]
    } else if (feature in labs && feature !== 'timestamp') {
      original = (labs as unknown as Record<string, number>)[feature]
      modified = (modifiedLabs as unknown as Record<string, number>)[feature]
    } else {
      continue
    }

    const delta = Math.round((modified - original) * 100) / 100
    if (delta !== 0) {
      changes.push({
        feature: FEATURE_LABELS[feature] || feature,
        original,
        modified,
        delta,
        unit: FEATURE_UNITS[feature] || '',
      })
    }
  }

  // Sort by absolute delta descending
  changes.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  return changes
}

function generateInsight(
  profile: InterventionProfile,
  input: SimulationInput,
  featureChanges: FeatureChange[],
  riskDelta24h: number
): string {
  const topChanges = featureChanges.slice(0, 2)
  const changeDescriptions = topChanges.map((c) => {
    const direction = c.delta > 0 ? 'increase' : c.delta < 0 ? 'decrease' : 'maintain'
    const verb = direction === 'increase' ? 'improve' : direction === 'decrease' ? 'reduce' : 'maintain'
    if (c.feature === 'MAP' && c.delta > 0) {
      return `improve ${c.feature} from ${c.original} to ${c.modified} ${c.unit}`
    }
    if (c.delta < 0) {
      return `${verb} ${c.feature} from ${c.original} to ${c.modified} ${c.unit}`
    }
    return `${verb} ${c.feature} from ${c.original} to ${c.modified} ${c.unit}`
  })

  const riskChange = Math.abs(Math.round(riskDelta24h * 100))
  const riskDirection = riskDelta24h < 0 ? 'reduction' : 'increase'

  let insight = `${profile.label} at ${input.dose} ${profile.doseUnit}`
  if (changeDescriptions.length > 0) {
    insight += ` is projected to ${changeDescriptions.join(' and ')}`
  }
  insight += `, resulting in a ${riskChange}% ${riskDirection} in 24h deterioration risk.`
  insight += ` This aligns with ${profile.guideline}.`

  return insight
}

function computeConfidence(
  profile: InterventionProfile,
  vitals: VitalSigns,
  labs: LabValues,
  input: SimulationInput
): number {
  let confidence = profile.evidenceStrength

  // Reduce confidence for extreme doses
  const doseFactor = input.dose / profile.standardDose
  if (doseFactor > 2.0 || doseFactor < 0.5) {
    confidence -= 0.08
  }

  // Reduce confidence for very late timing
  if (input.timing > 24) {
    confidence -= 0.05
  }

  // Reduce confidence for extreme vital values (out of typical range)
  if (vitals.heartRate < 50 || vitals.heartRate > 150) confidence -= 0.05
  if (labs.lactate > 10) confidence -= 0.08
  if (vitals.map < 50) confidence -= 0.05

  return Math.max(0.4, Math.min(0.95, confidence))
}

// ─── Main Simulation Function ───────────────────────────────────────────────

export async function runSimulation(
  vitals: VitalSigns,
  labs: LabValues,
  age: number,
  sex: 'M' | 'F',
  condition: Condition,
  input: SimulationInput
): Promise<SimulationOutput> {
  const profile = INTERVENTION_PROFILES[input.interventionType]
  if (!profile) {
    throw new Error(`Unknown intervention type: ${input.interventionType}`)
  }

  // Ensure model is ready
  if (!isModelReady()) {
    await initializeModel()
  }

  // Step 1: Compute scaled intervention effects
  const effects = computeScaledEffects(profile, input)

  // Step 2: Apply effects to create modified features
  const modifiedVitals = applyEffectsToVitals(vitals, effects)
  const modifiedLabs = applyEffectsToLabs(labs, effects)

  // Step 3: Run ClinicalRiskNet on both original and modified features
  const [originalPrediction, simulatedPrediction] = await Promise.all([
    predictRisk(vitals, labs, age, sex, condition),
    predictRisk(modifiedVitals, modifiedLabs, age, sex, condition),
  ])

  // Step 4: Build feature change list
  const featureChanges = buildFeatureChanges(vitals, labs, modifiedVitals, modifiedLabs, effects)

  // Step 5: Compute risk delta for insight
  const riskDelta24h = simulatedPrediction.horizon24h - originalPrediction.horizon24h

  // Step 6: Generate clinical insight
  const insight = generateInsight(profile, input, featureChanges, riskDelta24h)

  // Step 7: Compute confidence
  const confidence = computeConfidence(profile, vitals, labs, input)

  return {
    currentRisk: {
      horizon6h: Math.round(originalPrediction.horizon6h * 100),
      horizon12h: Math.round(originalPrediction.horizon12h * 100),
      horizon24h: Math.round(originalPrediction.horizon24h * 100),
      horizon48h: Math.round(originalPrediction.horizon48h * 100),
    },
    simulatedRisk: {
      horizon6h: Math.round(simulatedPrediction.horizon6h * 100),
      horizon12h: Math.round(simulatedPrediction.horizon12h * 100),
      horizon24h: Math.round(simulatedPrediction.horizon24h * 100),
      horizon48h: Math.round(simulatedPrediction.horizon48h * 100),
    },
    featureChanges,
    insight,
    confidence,
    guideline: profile.guideline,
  }
}
