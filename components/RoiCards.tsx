import type { RoiScenario } from '@/lib/types';

export function RoiCards({ scenarios }: { scenarios: RoiScenario[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {scenarios.map((scenario) => (
        <div key={scenario.id} className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Automation scenario</p>
          <h3 className="mt-2 text-xl font-black text-slate-950">{scenario.automation_type}</h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Throughput gain</p>
              <p className="mt-2 text-2xl font-black text-slate-950">{scenario.estimated_throughput_gain}%</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Labor saved</p>
              <p className="mt-2 text-2xl font-black text-slate-950">{scenario.estimated_labor_hours_saved}h</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Payback</p>
              <p className="mt-2 text-2xl font-black text-slate-950">{scenario.payback_months}mo</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
