import type { Zone } from '@/lib/types';
import { RiskBadge } from './RiskBadge';

export function ZoneMap({ zones }: { zones: Zone[] }) {
  return (
    <div className="card grid-bg p-5">
      <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Warehouse Spine</p>
          <h2 className="text-xl font-black tracking-tight text-slate-950">Digital twin flow map</h2>
        </div>
        <p className="max-w-xl text-sm text-slate-600">The MVP models the central movement path first. This keeps the product practical for legacy sites that cannot pause operations for full-facility automation.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {zones.map((zone, index) => (
          <div key={zone.id} className="relative">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-black text-slate-950">{zone.name}</p>
                  <p className="text-xs text-slate-500">{zone.zone_type}</p>
                </div>
                <RiskBadge risk={zone.risk_level} />
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Load</span>
                    <span>{zone.current_load}%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-cobalt" style={{ width: `${Math.min(zone.current_load, 100)}%` }} />
                  </div>
                </div>
                <p className="text-xs text-slate-500">Avg delay: <span className="font-bold text-slate-800">{zone.avg_delay_min} min</span></p>
              </div>
            </div>
            {index < zones.length - 1 ? <div className="hidden lg:block absolute -right-5 top-1/2 text-2xl font-black text-cobalt">→</div> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
