import { AppShell } from '@/components/AppShell';
import { EventTable } from '@/components/EventTable';
import { InsightTable } from '@/components/InsightTable';
import { MetricCard } from '@/components/MetricCard';
import { ZoneMap } from '@/components/ZoneMap';
import { getDashboardMetrics, getFacilitySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [metrics, snapshot] = await Promise.all([getDashboardMetrics(), getFacilitySnapshot()]);

  return (
    <AppShell title="Command Center" subtitle="Live operational view for the facility spine, delay signals, and the first robotics deployment opportunity.">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Movement events" value={metrics.movementEvents} helper="Events in the operational database" />
        <MetricCard label="Delayed events" value={metrics.delayedEvents} helper="Events that require operations review" />
        <MetricCard label="Readiness score" value={`${metrics.automationReadiness}/100`} helper="Delay + repeatability + route consistency" />
        <MetricCard label="Expected gain" value={`${metrics.throughputGain}%`} helper="Top ROI scenario estimate" />
      </div>

      <div className="mt-6">
        <ZoneMap zones={snapshot.zones} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 className="mb-3 text-lg font-black text-slate-950">Bottleneck insights</h2>
          <InsightTable insights={snapshot.insights.slice(0, 3)} />
        </div>
        <div>
          <h2 className="mb-3 text-lg font-black text-slate-950">Recent movement events</h2>
          <EventTable events={snapshot.events.slice(0, 6)} />
        </div>
      </div>
    </AppShell>
  );
}
