import type { BottleneckInsight } from '@/lib/types';
import { RiskBadge } from './RiskBadge';

export function InsightTable({ insights }: { insights: BottleneckInsight[] }) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th>Lane</th>
            <th>Risk</th>
            <th>Avg delay</th>
            <th>Lost hours / shift</th>
            <th>Recommendation</th>
          </tr>
        </thead>
        <tbody>
          {insights.map((insight) => (
            <tr key={insight.id}>
              <td className="font-black text-slate-950">{insight.zone_pair}</td>
              <td><RiskBadge risk={insight.risk_level} /></td>
              <td>{insight.avg_delay_min} min</td>
              <td>{insight.lost_hours_per_shift} hours</td>
              <td className="max-w-xl">{insight.recommendation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
