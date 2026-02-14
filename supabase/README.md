# Supabase Database Setup

This folder contains the SQL files needed to set up the Vivaro database in Supabase.

## Setup Instructions

### 1. Open Supabase SQL Editor

1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Select your project
3. Navigate to **SQL Editor** in the left sidebar

### 2. Run the Schema

1. Click **New Query**
2. Copy the entire contents of `schema.sql`
3. Paste into the SQL Editor
4. Click **Run** (or press Cmd/Ctrl + Enter)

This will create all the tables, indexes, and security policies.

### 3. Run the Seed Data

1. Click **New Query** again
2. Copy the entire contents of `seed.sql`
3. Paste into the SQL Editor
4. Click **Run**

This will populate the database with sample patients, vitals, labs, alerts, and more.

## Database Tables

| Table | Description |
|-------|-------------|
| `users` | System users (clinicians, admins, researchers) |
| `patients` | ICU patient records |
| `vital_signs` | Patient vital sign measurements |
| `lab_values` | Laboratory test results |
| `interventions` | Active treatments and medications |
| `risk_predictions` | AI model risk predictions |
| `feature_importance` | Explainability data for predictions |
| `alerts` | System-generated clinical alerts |
| `timeline_events` | Patient timeline/history |
| `simulations` | What-if treatment simulations |
| `trajectory_predictions` | Predicted vital sign trajectories |

## Sample Data Summary

After running the seed script, you'll have:

- **8 patients** (4 Sepsis, 4 ADHF)
- **2 critical patients** (John Martinez, David Chen)
- **7 active alerts** (4 unacknowledged)
- **Vital signs** for all patients
- **Lab values** for all patients
- **Active interventions** for critical patients
- **Risk predictions** with feature importance
- **Timeline events** for critical patients
- **Trajectory predictions** for 2 patients

## Verifying Setup

After running both SQL files, you can verify the data:

```sql
-- Check patient count
SELECT COUNT(*) FROM patients;

-- Check alerts
SELECT * FROM alerts WHERE acknowledged = false;

-- Check a patient with all related data
SELECT 
  p.name,
  v.heart_rate,
  v.map,
  r.horizon_6h as risk_6h
FROM patients p
LEFT JOIN vital_signs v ON v.patient_id = p.id
LEFT JOIN risk_predictions r ON r.patient_id = p.id
WHERE p.name = 'John Martinez'
ORDER BY v.timestamp DESC
LIMIT 1;
```

## Troubleshooting

### "relation already exists" error
The schema uses `CREATE TABLE IF NOT EXISTS`, so you can safely re-run it.

### "duplicate key" error
If you need to re-run the seed data, first clear the tables:
```sql
TRUNCATE TABLE simulations, trajectory_predictions, timeline_events, 
  alerts, feature_importance, risk_predictions, interventions, 
  lab_values, vital_signs, patients, users CASCADE;
```

### RLS Policy errors
Make sure you're running the SQL as the database owner (postgres role).
