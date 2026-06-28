import type { RiskLevel } from '@/lib/types';

export function RiskBadge({ risk }: { risk: RiskLevel | string }) {
  const className = risk === 'high' ? 'status-high' : risk === 'medium' ? 'status-medium' : risk === 'low' ? 'status-low' : 'status-neutral';
  return <span className={`badge ${className}`}>{risk}</span>;
}
