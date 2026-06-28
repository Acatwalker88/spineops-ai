import { AppShell } from '@/components/AppShell';
import { ZoneMap } from '@/components/ZoneMap';
import { getFacilitySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function DigitalTwinPage() {
  const snapshot = await getFacilitySnapshot();

  return (
    <AppShell title="Digital Twin" subtitle="A first-principles representation of the warehouse spine, designed for fast evidence-based automation decisions.">
      <ZoneMap zones={snapshot.zones} />
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Facility</p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">{snapshot.facility.name}</h2>
          <p className="mt-2 text-sm text-slate-600">{snapshot.facility.industry}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Daily volume</p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">{snapshot.facility.daily_order_volume.toLocaleString()} orders</h2>
          <p className="mt-2 text-sm text-slate-600">Baseline volume used to frame ROI scenarios.</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Automation level</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">{snapshot.facility.automation_level}</h2>
          <p className="mt-2 text-sm text-slate-600">Current state before robotics investment.</p>
        </div>
      </div>
    </AppShell>
  );
}
