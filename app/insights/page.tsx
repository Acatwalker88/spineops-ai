import { AppShell } from '@/components/AppShell';
import { InsightTable } from '@/components/InsightTable';
import { getFacilitySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function InsightsPage() {
  const snapshot = await getFacilitySnapshot();
  const topInsight = snapshot.insights[0];

  return (
    <AppShell title="Bottleneck Intelligence" subtitle="Refined operational insights generated from raw movement events, ranked by delay and automation impact.">
      {topInsight ? (
        <div className="mb-6 rounded-[2rem] bg-ink p-6 text-white shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200">Primary automation wedge</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">{topInsight.zone_pair}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">{topInsight.recommendation}</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-slate-300">Avg delay</p><p className="mt-2 text-2xl font-black">{topInsight.avg_delay_min} min</p></div>
            <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-slate-300">Lost hours</p><p className="mt-2 text-2xl font-black">{topInsight.lost_hours_per_shift}h / shift</p></div>
            <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-slate-300">Risk</p><p className="mt-2 text-2xl font-black capitalize">{topInsight.risk_level}</p></div>
          </div>
        </div>
      ) : null}
      <InsightTable insights={snapshot.insights} />
    </AppShell>
  );
}
