export function MetricCard({ label, value, helper }: { label: string; value: string | number; helper: string }) {
  return (
    <div className="metric-card">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-black tracking-tight text-slate-950">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </div>
  );
}
