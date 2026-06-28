import type { BottleneckInsight, MovementEvent, ParsedMovementRow, RiskLevel, RoiScenario } from './types';

export function classifyRisk(avgDelayMin: number, delayedEvents: number): RiskLevel {
  if (avgDelayMin >= 40 || delayedEvents >= 3) return 'high';
  if (avgDelayMin >= 20 || delayedEvents >= 1) return 'medium';
  return 'low';
}

export function calculateAutomationReadiness(avgDelayMin: number, repeatDelays: number, routeConsistency: number): number {
  let score = 38;
  if (avgDelayMin > 20) score += 12;
  if (avgDelayMin > 35) score += 12;
  if (repeatDelays >= 2) score += 14;
  if (repeatDelays >= 4) score += 10;
  if (routeConsistency > 0.55) score += 8;
  if (routeConsistency > 0.75) score += 6;
  return Math.max(0, Math.min(score, 100));
}

export function calculateLostHoursPerShift(avgDelayMin: number, delayedEvents: number, shiftHours = 8): number {
  const lostMinutes = avgDelayMin * Math.max(delayedEvents, 1);
  return Number(Math.min(lostMinutes / 60, shiftHours * 2).toFixed(1));
}

export function generateRecommendation(zonePair: string, risk: RiskLevel): string {
  if (risk === 'high') {
    return `Start with AMR-assisted movement on ${zonePair}. This lane has repeated delay, predictable routing, and a clear first automation wedge.`;
  }

  if (risk === 'medium') {
    return `Improve dispatch rules and scan-triggered work release for ${zonePair}. Re-measure before investing in hardware.`;
  }

  return `Monitor ${zonePair}. The lane is stable enough to avoid immediate automation spend.`;
}

export function buildInsightsFromEvents(facilityId: string, events: MovementEvent[]): BottleneckInsight[] {
  const groups = new Map<string, MovementEvent[]>();

  for (const event of events) {
    const key = `${event.from_zone} → ${event.to_zone}`;
    const list = groups.get(key) ?? [];
    list.push(event);
    groups.set(key, list);
  }

  return Array.from(groups.entries())
    .map(([zonePair, list], index) => {
      const avg = list.reduce((sum, item) => sum + item.duration_min, 0) / Math.max(list.length, 1);
      const delayed = list.filter((item) => item.status !== 'completed').length;
      const risk = classifyRisk(avg, delayed);

      return {
        id: `generated-insight-${index}`,
        facility_id: facilityId,
        zone_pair: zonePair,
        avg_delay_min: Number(avg.toFixed(1)),
        lost_hours_per_shift: calculateLostHoursPerShift(avg, delayed),
        risk_level: risk,
        recommendation: generateRecommendation(zonePair, risk)
      };
    })
    .sort((a, b) => b.avg_delay_min - a.avg_delay_min);
}

export function buildRoiScenario(facilityId: string, topInsight: BottleneckInsight): RoiScenario {
  const readiness = calculateAutomationReadiness(topInsight.avg_delay_min, Math.ceil(topInsight.lost_hours_per_shift / 2), 0.72);
  const throughputGain = Math.round(8 + readiness / 6 + topInsight.lost_hours_per_shift / 2);
  const paybackMonths = Math.max(4, Math.round(18 - throughputGain / 2));

  return {
    id: 'generated-roi-1',
    facility_id: facilityId,
    automation_type: topInsight.risk_level === 'high' ? 'AMR-assisted internal transport' : 'Workflow dispatch optimization',
    estimated_throughput_gain: throughputGain,
    estimated_labor_hours_saved: topInsight.lost_hours_per_shift,
    payback_months: paybackMonths
  };
}

export function parseCsvMovementEvents(rawCsv: string): ParsedMovementRow[] {
  const lines = rawCsv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((header) => header.trim().toLowerCase());
  const requiredHeaders = ['from_zone', 'to_zone', 'duration_min', 'status'];
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) {
      throw new Error(`CSV is missing required column: ${header}`);
    }
  }

  return lines.slice(1).map((line, index) => {
    const values = line.split(',').map((value) => value.trim());
    const record = Object.fromEntries(headers.map((header, idx) => [header, values[idx]]));
    const status = String(record.status ?? 'completed').toLowerCase();

    if (!['completed', 'delayed', 'blocked'].includes(status)) {
      throw new Error(`Row ${index + 2} has unsupported status: ${record.status}`);
    }

    const duration = Number(record.duration_min);
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error(`Row ${index + 2} has invalid duration_min: ${record.duration_min}`);
    }

    return {
      timestamp: record.timestamp,
      asset_id: record.asset_id || record.asset_code || `ASSET-${String(index + 1).padStart(2, '0')}`,
      from_zone: String(record.from_zone),
      to_zone: String(record.to_zone),
      duration_min: duration,
      status: status as ParsedMovementRow['status']
    };
  });
}
