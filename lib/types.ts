export type RiskLevel = 'low' | 'medium' | 'high';

export type Facility = {
  id: string;
  name: string;
  industry: string;
  daily_order_volume: number;
  workers_per_shift: number;
  automation_level: string;
  created_at?: string;
};

export type Zone = {
  id: string;
  facility_id: string;
  name: string;
  sequence_order: number;
  zone_type: string;
  current_load: number;
  avg_delay_min: number;
  risk_level: RiskLevel;
};

export type Asset = {
  id: string;
  facility_id: string;
  asset_code: string;
  asset_type: string;
  status: string;
};

export type MovementEvent = {
  id: string;
  facility_id: string;
  asset_code?: string;
  from_zone: string;
  to_zone: string;
  duration_min: number;
  status: 'completed' | 'delayed' | 'blocked';
  occurred_at: string;
};

export type BottleneckInsight = {
  id: string;
  facility_id: string;
  zone_pair: string;
  avg_delay_min: number;
  lost_hours_per_shift: number;
  risk_level: RiskLevel;
  recommendation: string;
  created_at?: string;
};

export type RoiScenario = {
  id: string;
  facility_id: string;
  automation_type: string;
  estimated_throughput_gain: number;
  estimated_labor_hours_saved: number;
  payback_months: number;
  created_at?: string;
};

export type DashboardMetrics = {
  activeFacilities: number;
  movementEvents: number;
  delayedEvents: number;
  highestRiskLane: string;
  automationReadiness: number;
  lostHoursPerShift: number;
  throughputGain: number;
};

export type FacilitySnapshot = {
  facility: Facility;
  zones: Zone[];
  events: MovementEvent[];
  insights: BottleneckInsight[];
  roi: RoiScenario[];
};

export type ParsedMovementRow = {
  timestamp?: string;
  asset_id?: string;
  from_zone: string;
  to_zone: string;
  duration_min: number;
  status: 'completed' | 'delayed' | 'blocked';
};
