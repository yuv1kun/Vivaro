-- Vivaro ICU Digital Twin Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('clinician', 'administrator', 'researcher')),
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PATIENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mrn TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  sex TEXT NOT NULL CHECK (sex IN ('M', 'F')),
  bed TEXT NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('sepsis', 'adhf')),
  admission_date TIMESTAMPTZ NOT NULL,
  last_update TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discharged', 'deceased')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VITAL SIGNS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vital_signs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  heart_rate NUMERIC NOT NULL,
  respiratory_rate NUMERIC NOT NULL,
  blood_pressure_systolic NUMERIC NOT NULL,
  blood_pressure_diastolic NUMERIC NOT NULL,
  map NUMERIC NOT NULL,
  spo2 NUMERIC NOT NULL,
  temperature NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- LAB VALUES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS lab_values (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lactate NUMERIC,
  creatinine NUMERIC,
  wbc NUMERIC,
  sodium NUMERIC,
  potassium NUMERIC,
  hemoglobin NUMERIC,
  platelets NUMERIC,
  bilirubin NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INTERVENTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS interventions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('iv_fluids', 'vasopressor', 'diuretic', 'oxygen', 'antibiotic', 'other')),
  name TEXT NOT NULL,
  dose TEXT NOT NULL,
  unit TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- RISK PREDICTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS risk_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  horizon_6h NUMERIC NOT NULL,
  horizon_12h NUMERIC NOT NULL,
  horizon_24h NUMERIC NOT NULL,
  horizon_48h NUMERIC NOT NULL,
  confidence_6h NUMERIC NOT NULL,
  confidence_12h NUMERIC NOT NULL,
  confidence_24h NUMERIC NOT NULL,
  confidence_48h NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FEATURE IMPORTANCE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS feature_importance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  prediction_id UUID REFERENCES risk_predictions(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  importance NUMERIC NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ALERTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'moderate', 'high', 'critical')),
  message TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_by UUID REFERENCES users(id),
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TIMELINE EVENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('intervention', 'lab', 'procedure', 'alert', 'admission', 'diagnosis')),
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SIMULATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS simulations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  intervention_type TEXT NOT NULL,
  timing INTEGER,
  dose NUMERIC,
  duration INTEGER,
  drug TEXT,
  frequency TEXT,
  current_risk_6h NUMERIC,
  current_risk_12h NUMERIC,
  current_risk_24h NUMERIC,
  current_risk_48h NUMERIC,
  simulated_risk_6h NUMERIC,
  simulated_risk_12h NUMERIC,
  simulated_risk_24h NUMERIC,
  simulated_risk_48h NUMERIC,
  confidence NUMERIC,
  insight TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TRAJECTORY PREDICTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS trajectory_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  hour INTEGER NOT NULL,
  heart_rate NUMERIC,
  heart_rate_lower NUMERIC,
  heart_rate_upper NUMERIC,
  map NUMERIC,
  map_lower NUMERIC,
  map_upper NUMERIC,
  lactate NUMERIC,
  lactate_lower NUMERIC,
  lactate_upper NUMERIC,
  spo2 NUMERIC,
  spo2_lower NUMERIC,
  spo2_upper NUMERIC,
  risk NUMERIC,
  risk_lower NUMERIC,
  risk_upper NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_vital_signs_patient_id ON vital_signs(patient_id);
CREATE INDEX IF NOT EXISTS idx_vital_signs_timestamp ON vital_signs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_lab_values_patient_id ON lab_values(patient_id);
CREATE INDEX IF NOT EXISTS idx_interventions_patient_id ON interventions(patient_id);
CREATE INDEX IF NOT EXISTS idx_risk_predictions_patient_id ON risk_predictions(patient_id);
CREATE INDEX IF NOT EXISTS idx_alerts_patient_id ON alerts(patient_id);
CREATE INDEX IF NOT EXISTS idx_alerts_acknowledged ON alerts(acknowledged);
CREATE INDEX IF NOT EXISTS idx_patients_status ON patients(status);
CREATE INDEX IF NOT EXISTS idx_patients_condition ON patients(condition);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE vital_signs ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_importance ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE trajectory_predictions ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all data (for demo purposes)
CREATE POLICY "Allow authenticated read access" ON users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON patients FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON vital_signs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON lab_values FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON interventions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON risk_predictions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON feature_importance FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON alerts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON timeline_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON simulations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read access" ON trajectory_predictions FOR SELECT TO authenticated USING (true);

-- Allow anon access for demo (remove in production)
CREATE POLICY "Allow anon read access" ON users FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON patients FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON vital_signs FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON lab_values FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON interventions FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON risk_predictions FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON feature_importance FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON alerts FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON timeline_events FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON simulations FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon read access" ON trajectory_predictions FOR SELECT TO anon USING (true);

-- Allow updates to alerts (for acknowledging)
CREATE POLICY "Allow alert updates" ON alerts FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow anon alert updates" ON alerts FOR UPDATE TO anon USING (true);

-- Allow insert for simulations
CREATE POLICY "Allow simulation inserts" ON simulations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow anon simulation inserts" ON simulations FOR INSERT TO anon WITH CHECK (true);
