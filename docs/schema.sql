CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  daily_order_volume INT DEFAULT 0,
  workers_per_shift INT DEFAULT 0,
  automation_level TEXT DEFAULT 'Unknown',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sequence_order INT NOT NULL,
  zone_type TEXT DEFAULT 'Operational',
  current_load INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (facility_id, name)
);

CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  asset_code TEXT NOT NULL,
  asset_type TEXT DEFAULT 'Forklift',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (facility_id, asset_code)
);

CREATE TABLE IF NOT EXISTS movement_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
  from_zone_id UUID REFERENCES zones(id) ON DELETE SET NULL,
  to_zone_id UUID REFERENCES zones(id) ON DELETE SET NULL,
  duration_min INT NOT NULL CHECK (duration_min > 0),
  status TEXT NOT NULL CHECK (status IN ('completed', 'delayed', 'blocked')),
  occurred_at TIMESTAMP NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bottleneck_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  zone_pair TEXT NOT NULL,
  avg_delay_min NUMERIC NOT NULL,
  lost_hours_per_shift NUMERIC NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  recommendation TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roi_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  automation_type TEXT NOT NULL,
  estimated_throughput_gain NUMERIC NOT NULL,
  estimated_labor_hours_saved NUMERIC NOT NULL,
  payback_months NUMERIC NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_movement_facility_time ON movement_events(facility_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_movement_status ON movement_events(status);
CREATE INDEX IF NOT EXISTS idx_bottleneck_risk ON bottleneck_insights(risk_level);
CREATE INDEX IF NOT EXISTS idx_zones_facility_order ON zones(facility_id, sequence_order);
