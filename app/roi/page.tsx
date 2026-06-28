import { AppShell } from '@/components/AppShell';
import { RoiCards } from '@/components/RoiCards';
import { getFacilitySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function RoiPage() {
  const snapshot = await getFacilitySnapshot();

  return (
    <AppShell title="ROI Scenarios" subtitle="Translate operational friction into CFO-readable automation cases: throughput gain, labor-hour recovery, and payback period.">
      <RoiCards scenarios={snapshot.roi} />
      <div className="mt-6 card p-5">
        <h2 className="text-lg font-black text-slate-950">Decision logic</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">SpineOps AI does not recommend full-facility automation by default. It starts from the lane with the strongest combination of repeatable movement, high delay, and near-term operational value. This makes the product credible for legacy industrial firms with limited deployment tolerance.</p>
      </div>
    </AppShell>
  );
}
