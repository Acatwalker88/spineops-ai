import type { BottleneckInsight, DashboardMetrics, FacilitySnapshot, MovementEvent, RoiScenario, Zone } from './types';

export const DEMO_FACILITY_ID = 'demo-facility';

export const demoSnapshot: FacilitySnapshot = {
  facility: {
    id: DEMO_FACILITY_ID,
    name: 'Niagara Fulfillment Center',
    industry: '3PL Warehouse',
    daily_order_volume: 1200,
    workers_per_shift: 18,
    automation_level: 'Manual forklifts + barcode scanners'
  },
  zones: [
    { id: 'zone-receiving', facility_id: DEMO_FACILITY_ID, name: 'Receiving', sequence_order: 1, zone_type: 'Inbound', current_load: 64, avg_delay_min: 9, risk_level: 'low' },
    { id: 'zone-storage', facility_id: DEMO_FACILITY_ID, name: 'Storage', sequence_order: 2, zone_type: 'Inventory', current_load: 71, avg_delay_min: 18, risk_level: 'medium' },
    { id: 'zone-picking', facility_id: DEMO_FACILITY_ID, name: 'Picking', sequence_order: 3, zone_type: 'Fulfillment', current_load: 91, avg_delay_min: 42, risk_level: 'high' },
    { id: 'zone-packing', facility_id: DEMO_FACILITY_ID, name: 'Packing', sequence_order: 4, zone_type: 'Fulfillment', current_load: 82, avg_delay_min: 31, risk_level: 'high' },
    { id: 'zone-shipping', facility_id: DEMO_FACILITY_ID, name: 'Shipping', sequence_order: 5, zone_type: 'Outbound', current_load: 56, avg_delay_min: 12, risk_level: 'low' }
  ],
  events: [
    { id: 'evt-1', facility_id: DEMO_FACILITY_ID, asset_code: 'FORK-01', from_zone: 'Receiving', to_zone: 'Storage', duration_min: 12, status: 'completed', occurred_at: '2026-06-27T08:10:00.000Z' },
    { id: 'evt-2', facility_id: DEMO_FACILITY_ID, asset_code: 'FORK-03', from_zone: 'Storage', to_zone: 'Picking', duration_min: 29, status: 'delayed', occurred_at: '2026-06-27T08:25:00.000Z' },
    { id: 'evt-3', facility_id: DEMO_FACILITY_ID, asset_code: 'FORK-02', from_zone: 'Picking', to_zone: 'Packing', duration_min: 44, status: 'delayed', occurred_at: '2026-06-27T08:50:00.000Z' },
    { id: 'evt-4', facility_id: DEMO_FACILITY_ID, asset_code: 'FORK-04', from_zone: 'Picking', to_zone: 'Packing', duration_min: 47, status: 'delayed', occurred_at: '2026-06-27T09:15:00.000Z' },
    { id: 'evt-5', facility_id: DEMO_FACILITY_ID, asset_code: 'FORK-01', from_zone: 'Packing', to_zone: 'Shipping', duration_min: 16, status: 'completed', occurred_at: '2026-06-27T09:45:00.000Z' },
    { id: 'evt-6', facility_id: DEMO_FACILITY_ID, asset_code: 'AMR-PILOT', from_zone: 'Storage', to_zone: 'Picking', duration_min: 20, status: 'completed', occurred_at: '2026-06-27T10:05:00.000Z' }
  ],
  insights: [
    {
      id: 'insight-1',
      facility_id: DEMO_FACILITY_ID,
      zone_pair: 'Picking → Packing',
      avg_delay_min: 45.5,
      lost_hours_per_shift: 8.6,
      risk_level: 'high',
      recommendation: 'Pilot AMR-assisted transport between Picking and Packing before automating the full facility.'
    },
    {
      id: 'insight-2',
      facility_id: DEMO_FACILITY_ID,
      zone_pair: 'Storage → Picking',
      avg_delay_min: 24.5,
      lost_hours_per_shift: 3.1,
      risk_level: 'medium',
      recommendation: 'Add directed picking waves and scan-triggered dispatch before adding new hardware.'
    }
  ],
  roi: [
    {
      id: 'roi-1',
      facility_id: DEMO_FACILITY_ID,
      automation_type: 'AMR-assisted internal transport',
      estimated_throughput_gain: 18,
      estimated_labor_hours_saved: 8.6,
      payback_months: 9
    },
    {
      id: 'roi-2',
      facility_id: DEMO_FACILITY_ID,
      automation_type: 'Computer vision congestion monitoring',
      estimated_throughput_gain: 11,
      estimated_labor_hours_saved: 4.2,
      payback_months: 6
    }
  ]
};

export function demoMetrics(snapshot: FacilitySnapshot = demoSnapshot): DashboardMetrics {
  const delayedEvents = snapshot.events.filter((event) => event.status !== 'completed').length;
  const topInsight = snapshot.insights[0];

  return {
    activeFacilities: 1,
    movementEvents: snapshot.events.length,
    delayedEvents,
    highestRiskLane: topInsight?.zone_pair ?? 'No bottleneck detected',
    automationReadiness: 74,
    lostHoursPerShift: topInsight?.lost_hours_per_shift ?? 0,
    throughputGain: snapshot.roi[0]?.estimated_throughput_gain ?? 0
  };
}

export function demoZones(): Zone[] {
  return demoSnapshot.zones;
}

export function demoEvents(): MovementEvent[] {
  return demoSnapshot.events;
}

export function demoInsights(): BottleneckInsight[] {
  return demoSnapshot.insights;
}

export function demoRoi(): RoiScenario[] {
  return demoSnapshot.roi;
}
