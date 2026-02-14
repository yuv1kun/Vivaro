-- Vivaro ICU Digital Twin Sample Data
-- Run this after schema.sql in Supabase SQL Editor

-- ============================================
-- SAMPLE USERS
-- ============================================
INSERT INTO users (id, email, name, role) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'dr.sarah.chen@hospital.org', 'Dr. Sarah Chen', 'clinician'),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'dr.james.wilson@hospital.org', 'Dr. James Wilson', 'clinician'),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'admin@hospital.org', 'System Admin', 'administrator'),
  ('d4e5f6a7-b8c9-0123-def0-234567890123', 'researcher@hospital.org', 'Dr. Emily Research', 'researcher');

-- ============================================
-- SAMPLE PATIENTS
-- ============================================
INSERT INTO patients (id, mrn, name, age, sex, bed, condition, admission_date, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'MRN-2024-001', 'John Martinez', 67, 'M', 'ICU-101', 'sepsis', NOW() - INTERVAL '3 days', 'active'),
  ('22222222-2222-2222-2222-222222222222', 'MRN-2024-002', 'Eleanor Thompson', 72, 'F', 'ICU-102', 'adhf', NOW() - INTERVAL '5 days', 'active'),
  ('33333333-3333-3333-3333-333333333333', 'MRN-2024-003', 'Robert Kim', 58, 'M', 'ICU-103', 'sepsis', NOW() - INTERVAL '1 day', 'active'),
  ('44444444-4444-4444-4444-444444444444', 'MRN-2024-004', 'Maria Garcia', 81, 'F', 'ICU-104', 'adhf', NOW() - INTERVAL '7 days', 'active'),
  ('55555555-5555-5555-5555-555555555555', 'MRN-2024-005', 'David Chen', 45, 'M', 'ICU-105', 'sepsis', NOW() - INTERVAL '2 days', 'active'),
  ('66666666-6666-6666-6666-666666666666', 'MRN-2024-006', 'Patricia Williams', 63, 'F', 'ICU-106', 'adhf', NOW() - INTERVAL '4 days', 'active'),
  ('77777777-7777-7777-7777-777777777777', 'MRN-2024-007', 'Michael Brown', 55, 'M', 'ICU-107', 'sepsis', NOW() - INTERVAL '6 days', 'active'),
  ('88888888-8888-8888-8888-888888888888', 'MRN-2024-008', 'Susan Davis', 69, 'F', 'ICU-108', 'adhf', NOW() - INTERVAL '2 days', 'active');

-- ============================================
-- VITAL SIGNS (Latest for each patient)
-- ============================================
-- Patient 1: John Martinez (Sepsis - Critical)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '5 minutes', 118, 28, 85, 52, 63, 91, 39.2),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '1 hour', 115, 26, 88, 54, 65, 92, 39.0),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '2 hours', 112, 24, 92, 58, 69, 93, 38.8),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '4 hours', 108, 22, 95, 60, 72, 94, 38.5);

-- Patient 2: Eleanor Thompson (ADHF - High)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('22222222-2222-2222-2222-222222222222', NOW() - INTERVAL '10 minutes', 98, 24, 145, 88, 107, 93, 37.1),
  ('22222222-2222-2222-2222-222222222222', NOW() - INTERVAL '1 hour', 96, 22, 142, 86, 105, 94, 37.0),
  ('22222222-2222-2222-2222-222222222222', NOW() - INTERVAL '2 hours', 94, 22, 140, 85, 103, 94, 37.0);

-- Patient 3: Robert Kim (Sepsis - High)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('33333333-3333-3333-3333-333333333333', NOW() - INTERVAL '8 minutes', 105, 22, 95, 62, 73, 94, 38.4),
  ('33333333-3333-3333-3333-333333333333', NOW() - INTERVAL '1 hour', 102, 21, 98, 64, 75, 95, 38.2);

-- Patient 4: Maria Garcia (ADHF - Moderate)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('44444444-4444-4444-4444-444444444444', NOW() - INTERVAL '15 minutes', 82, 18, 132, 78, 96, 96, 36.8),
  ('44444444-4444-4444-4444-444444444444', NOW() - INTERVAL '2 hours', 80, 17, 130, 76, 94, 97, 36.7);

-- Patient 5: David Chen (Sepsis - Critical)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '3 minutes', 125, 30, 82, 48, 59, 89, 39.5),
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '1 hour', 122, 28, 85, 50, 62, 90, 39.3);

-- Patient 6: Patricia Williams (ADHF - Low)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('66666666-6666-6666-6666-666666666666', NOW() - INTERVAL '20 minutes', 72, 16, 125, 75, 92, 98, 36.9);

-- Patient 7: Michael Brown (Sepsis - Moderate)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('77777777-7777-7777-7777-777777777777', NOW() - INTERVAL '12 minutes', 92, 20, 105, 68, 80, 95, 37.8);

-- Patient 8: Susan Davis (ADHF - High)
INSERT INTO vital_signs (patient_id, timestamp, heart_rate, respiratory_rate, blood_pressure_systolic, blood_pressure_diastolic, map, spo2, temperature) VALUES
  ('88888888-8888-8888-8888-888888888888', NOW() - INTERVAL '7 minutes', 102, 26, 158, 95, 116, 91, 37.2);

-- ============================================
-- LAB VALUES
-- ============================================
-- Patient 1: John Martinez
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '2 hours', 4.8, 2.1, 18.5, 138, 4.8, 10.2, 145, 2.1),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '8 hours', 4.2, 1.9, 17.2, 139, 4.6, 10.5, 152, 1.9);

-- Patient 2: Eleanor Thompson
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('22222222-2222-2222-2222-222222222222', NOW() - INTERVAL '3 hours', 1.8, 1.6, 9.2, 134, 4.2, 11.8, 210, 0.8);

-- Patient 3: Robert Kim
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('33333333-3333-3333-3333-333333333333', NOW() - INTERVAL '1 hour', 3.2, 1.4, 15.8, 140, 4.5, 12.1, 178, 1.2);

-- Patient 4: Maria Garcia
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('44444444-4444-4444-4444-444444444444', NOW() - INTERVAL '4 hours', 1.2, 1.1, 7.8, 136, 4.0, 12.5, 225, 0.6);

-- Patient 5: David Chen
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '30 minutes', 5.6, 2.4, 22.1, 135, 5.2, 9.8, 98, 2.8);

-- Patient 6: Patricia Williams
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('66666666-6666-6666-6666-666666666666', NOW() - INTERVAL '6 hours', 0.9, 0.9, 6.5, 140, 3.9, 13.2, 245, 0.5);

-- Patient 7: Michael Brown
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('77777777-7777-7777-7777-777777777777', NOW() - INTERVAL '5 hours', 2.1, 1.2, 12.4, 141, 4.3, 11.5, 195, 0.9);

-- Patient 8: Susan Davis
INSERT INTO lab_values (patient_id, timestamp, lactate, creatinine, wbc, sodium, potassium, hemoglobin, platelets, bilirubin) VALUES
  ('88888888-8888-8888-8888-888888888888', NOW() - INTERVAL '2 hours', 2.4, 1.8, 8.9, 132, 4.8, 10.8, 185, 1.1);

-- ============================================
-- INTERVENTIONS
-- ============================================
-- Patient 1: John Martinez
INSERT INTO interventions (patient_id, type, name, dose, unit, start_time, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'antibiotic', 'Vancomycin', '1000', 'mg', NOW() - INTERVAL '2 days', true),
  ('11111111-1111-1111-1111-111111111111', 'antibiotic', 'Piperacillin-Tazobactam', '4.5', 'g', NOW() - INTERVAL '2 days', true),
  ('11111111-1111-1111-1111-111111111111', 'vasopressor', 'Norepinephrine', '0.15', 'mcg/kg/min', NOW() - INTERVAL '6 hours', true),
  ('11111111-1111-1111-1111-111111111111', 'iv_fluids', 'Lactated Ringers', '125', 'mL/hr', NOW() - INTERVAL '1 day', true);

-- Patient 2: Eleanor Thompson
INSERT INTO interventions (patient_id, type, name, dose, unit, start_time, is_active) VALUES
  ('22222222-2222-2222-2222-222222222222', 'diuretic', 'Furosemide', '40', 'mg', NOW() - INTERVAL '4 days', true),
  ('22222222-2222-2222-2222-222222222222', 'other', 'Metoprolol', '25', 'mg', NOW() - INTERVAL '5 days', true),
  ('22222222-2222-2222-2222-222222222222', 'oxygen', 'Nasal Cannula O2', '4', 'L/min', NOW() - INTERVAL '3 days', true);

-- Patient 3: Robert Kim
INSERT INTO interventions (patient_id, type, name, dose, unit, start_time, is_active) VALUES
  ('33333333-3333-3333-3333-333333333333', 'antibiotic', 'Meropenem', '1', 'g', NOW() - INTERVAL '1 day', true),
  ('33333333-3333-3333-3333-333333333333', 'iv_fluids', 'Normal Saline', '100', 'mL/hr', NOW() - INTERVAL '1 day', true);

-- Patient 5: David Chen
INSERT INTO interventions (patient_id, type, name, dose, unit, start_time, is_active) VALUES
  ('55555555-5555-5555-5555-555555555555', 'vasopressor', 'Norepinephrine', '0.25', 'mcg/kg/min', NOW() - INTERVAL '4 hours', true),
  ('55555555-5555-5555-5555-555555555555', 'vasopressor', 'Vasopressin', '0.04', 'units/min', NOW() - INTERVAL '2 hours', true),
  ('55555555-5555-5555-5555-555555555555', 'antibiotic', 'Vancomycin', '1500', 'mg', NOW() - INTERVAL '1 day', true),
  ('55555555-5555-5555-5555-555555555555', 'oxygen', 'Mechanical Ventilation', 'FiO2 60%', '', NOW() - INTERVAL '6 hours', true);

-- Patient 8: Susan Davis
INSERT INTO interventions (patient_id, type, name, dose, unit, start_time, is_active) VALUES
  ('88888888-8888-8888-8888-888888888888', 'diuretic', 'Furosemide', '80', 'mg', NOW() - INTERVAL '1 day', true),
  ('88888888-8888-8888-8888-888888888888', 'oxygen', 'BiPAP', '12/5', 'cmH2O', NOW() - INTERVAL '12 hours', true);

-- ============================================
-- RISK PREDICTIONS
-- ============================================
INSERT INTO risk_predictions (id, patient_id, timestamp, horizon_6h, horizon_12h, horizon_24h, horizon_48h, confidence_6h, confidence_12h, confidence_24h, confidence_48h) VALUES
  ('a0111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', NOW(), 0.72, 0.68, 0.61, 0.55, 0.89, 0.85, 0.82, 0.78),
  ('a0222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', NOW(), 0.48, 0.52, 0.45, 0.42, 0.91, 0.88, 0.84, 0.80),
  ('a0333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', NOW(), 0.45, 0.42, 0.38, 0.35, 0.87, 0.84, 0.81, 0.77),
  ('a0444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444', NOW(), 0.28, 0.25, 0.22, 0.20, 0.92, 0.89, 0.86, 0.82),
  ('a0555555-5555-5555-5555-555555555555', '55555555-5555-5555-5555-555555555555', NOW(), 0.78, 0.75, 0.70, 0.65, 0.86, 0.83, 0.79, 0.75),
  ('a0666666-6666-6666-6666-666666666666', '66666666-6666-6666-6666-666666666666', NOW(), 0.15, 0.14, 0.12, 0.10, 0.94, 0.91, 0.88, 0.84),
  ('a0777777-7777-7777-7777-777777777777', '77777777-7777-7777-7777-777777777777', NOW(), 0.32, 0.30, 0.28, 0.25, 0.90, 0.87, 0.84, 0.80),
  ('a0888888-8888-8888-8888-888888888888', '88888888-8888-8888-8888-888888888888', NOW(), 0.52, 0.55, 0.50, 0.48, 0.88, 0.85, 0.82, 0.78);

-- ============================================
-- FEATURE IMPORTANCE (for critical patients)
-- ============================================
-- Patient 1: John Martinez
INSERT INTO feature_importance (patient_id, prediction_id, feature, importance, description) VALUES
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'Lactate', 0.22, 'Elevated lactate indicates tissue hypoperfusion'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'MAP', 0.18, 'Low MAP suggests hemodynamic instability'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'Temperature', 0.15, 'Fever indicates ongoing infection'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'WBC', 0.12, 'Elevated WBC suggests infection'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'Heart Rate', 0.10, 'Tachycardia as compensatory response'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'Creatinine', 0.08, 'Elevated creatinine indicates AKI'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'SpO2', 0.08, 'Decreased oxygen saturation'),
  ('11111111-1111-1111-1111-111111111111', 'a0111111-1111-1111-1111-111111111111', 'Respiratory Rate', 0.07, 'Tachypnea indicating respiratory distress');

-- Patient 5: David Chen
INSERT INTO feature_importance (patient_id, prediction_id, feature, importance, description) VALUES
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'Lactate', 0.25, 'Severely elevated lactate'),
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'MAP', 0.20, 'Critically low MAP despite vasopressors'),
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'SpO2', 0.15, 'Hypoxemia requiring mechanical ventilation'),
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'WBC', 0.12, 'Markedly elevated WBC'),
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'Platelets', 0.10, 'Thrombocytopenia suggesting DIC'),
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'Creatinine', 0.10, 'Acute kidney injury'),
  ('55555555-5555-5555-5555-555555555555', 'a0555555-5555-5555-5555-555555555555', 'Bilirubin', 0.08, 'Elevated bilirubin indicating liver dysfunction');

-- ============================================
-- ALERTS
-- ============================================
INSERT INTO alerts (patient_id, risk_level, message, timestamp, acknowledged) VALUES
  ('11111111-1111-1111-1111-111111111111', 'critical', 'Sepsis risk increased to 72%. Lactate 4.8, MAP 63. Consider escalating vasopressor support.', NOW() - INTERVAL '15 minutes', false),
  ('55555555-5555-5555-5555-555555555555', 'critical', 'Severe septic shock. Risk 78%. Multiple organ dysfunction. Urgent intervention required.', NOW() - INTERVAL '5 minutes', false),
  ('22222222-2222-2222-2222-222222222222', 'high', 'ADHF decompensation risk 48%. Increasing oxygen requirements. Consider diuretic adjustment.', NOW() - INTERVAL '30 minutes', false),
  ('88888888-8888-8888-8888-888888888888', 'high', 'ADHF risk trending up to 52%. Hypertensive, tachypneic. BiPAP initiated.', NOW() - INTERVAL '1 hour', false),
  ('33333333-3333-3333-3333-333333333333', 'high', 'Sepsis risk 45%. Lactate elevated at 3.2. Monitor response to antibiotics.', NOW() - INTERVAL '2 hours', true),
  ('77777777-7777-7777-7777-777777777777', 'moderate', 'Sepsis risk stable at 32%. Continue current management.', NOW() - INTERVAL '4 hours', true),
  ('44444444-4444-4444-4444-444444444444', 'moderate', 'ADHF risk 28%. Stable on current diuretic regimen.', NOW() - INTERVAL '6 hours', true);

-- ============================================
-- TIMELINE EVENTS
-- ============================================
-- Patient 1: John Martinez
INSERT INTO timeline_events (patient_id, timestamp, type, title, description) VALUES
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '3 days', 'admission', 'ICU Admission', 'Admitted from ED with suspected sepsis. Source: pneumonia.'),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '3 days' + INTERVAL '2 hours', 'diagnosis', 'Sepsis Confirmed', 'Blood cultures positive for Streptococcus pneumoniae.'),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '2 days', 'intervention', 'Antibiotics Started', 'Vancomycin and Piperacillin-Tazobactam initiated.'),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '1 day', 'lab', 'Labs Worsening', 'Lactate increased from 2.8 to 4.2. Creatinine rising.'),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '6 hours', 'intervention', 'Vasopressor Started', 'Norepinephrine initiated for hypotension.'),
  ('11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '15 minutes', 'alert', 'Critical Alert', 'Risk score exceeded 70% threshold.');

-- Patient 5: David Chen
INSERT INTO timeline_events (patient_id, timestamp, type, title, description) VALUES
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '2 days', 'admission', 'ICU Admission', 'Transfer from floor for septic shock.'),
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '2 days' + INTERVAL '1 hour', 'intervention', 'Resuscitation', 'Aggressive fluid resuscitation initiated.'),
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '1 day', 'intervention', 'Antibiotics', 'Broad spectrum antibiotics started.'),
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '6 hours', 'procedure', 'Intubation', 'Emergent intubation for respiratory failure.'),
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '4 hours', 'intervention', 'Vasopressors Escalated', 'Added vasopressin to norepinephrine.'),
  ('55555555-5555-5555-5555-555555555555', NOW() - INTERVAL '5 minutes', 'alert', 'Critical Alert', 'Multi-organ dysfunction. Risk 78%.');

-- ============================================
-- TRAJECTORY PREDICTIONS (for Patient 1)
-- ============================================
INSERT INTO trajectory_predictions (patient_id, hour, heart_rate, heart_rate_lower, heart_rate_upper, map, map_lower, map_upper, lactate, lactate_lower, lactate_upper, spo2, spo2_lower, spo2_upper, risk, risk_lower, risk_upper) VALUES
  ('11111111-1111-1111-1111-111111111111', 0, 118, 118, 118, 63, 63, 63, 4.8, 4.8, 4.8, 91, 91, 91, 72, 72, 72),
  ('11111111-1111-1111-1111-111111111111', 2, 115, 110, 120, 65, 60, 70, 4.5, 4.0, 5.0, 92, 90, 94, 70, 65, 75),
  ('11111111-1111-1111-1111-111111111111', 4, 112, 105, 119, 67, 61, 73, 4.2, 3.6, 4.8, 93, 90, 95, 68, 62, 74),
  ('11111111-1111-1111-1111-111111111111', 6, 108, 100, 116, 70, 63, 77, 3.8, 3.2, 4.4, 94, 91, 96, 65, 58, 72),
  ('11111111-1111-1111-1111-111111111111', 8, 105, 96, 114, 72, 64, 80, 3.5, 2.9, 4.1, 94, 91, 97, 62, 54, 70),
  ('11111111-1111-1111-1111-111111111111', 12, 100, 90, 110, 75, 66, 84, 3.0, 2.4, 3.6, 95, 92, 97, 58, 48, 68),
  ('11111111-1111-1111-1111-111111111111', 24, 92, 82, 102, 78, 68, 88, 2.2, 1.6, 2.8, 96, 93, 98, 48, 38, 58),
  ('11111111-1111-1111-1111-111111111111', 48, 85, 75, 95, 82, 72, 92, 1.5, 1.0, 2.0, 97, 94, 99, 35, 25, 45);

-- Trajectory for Patient 5 (worsening)
INSERT INTO trajectory_predictions (patient_id, hour, heart_rate, heart_rate_lower, heart_rate_upper, map, map_lower, map_upper, lactate, lactate_lower, lactate_upper, spo2, spo2_lower, spo2_upper, risk, risk_lower, risk_upper) VALUES
  ('55555555-5555-5555-5555-555555555555', 0, 125, 125, 125, 59, 59, 59, 5.6, 5.6, 5.6, 89, 89, 89, 78, 78, 78),
  ('55555555-5555-5555-5555-555555555555', 2, 128, 122, 134, 57, 52, 62, 5.9, 5.3, 6.5, 88, 85, 91, 80, 75, 85),
  ('55555555-5555-5555-5555-555555555555', 4, 130, 123, 137, 56, 50, 62, 6.1, 5.4, 6.8, 87, 84, 90, 82, 76, 88),
  ('55555555-5555-5555-5555-555555555555', 6, 128, 120, 136, 58, 51, 65, 5.8, 5.0, 6.6, 88, 84, 92, 80, 73, 87),
  ('55555555-5555-5555-5555-555555555555', 12, 122, 112, 132, 62, 54, 70, 5.0, 4.2, 5.8, 90, 86, 94, 75, 66, 84),
  ('55555555-5555-5555-5555-555555555555', 24, 115, 102, 128, 68, 58, 78, 4.0, 3.2, 4.8, 92, 88, 96, 68, 56, 80),
  ('55555555-5555-5555-5555-555555555555', 48, 105, 90, 120, 74, 62, 86, 3.0, 2.2, 3.8, 94, 90, 98, 58, 44, 72);
