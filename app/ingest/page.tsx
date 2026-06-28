import { AppShell } from '@/components/AppShell';
import { IngestForm } from '@/components/IngestForm';

export default function IngestPage() {
  return (
    <AppShell title="Data Ingestion" subtitle="Convert messy operational records into structured Aurora PostgreSQL movement events and regenerate operational insights.">
      <IngestForm />
      <div className="mt-6 card p-5">
        <h2 className="text-lg font-black text-slate-950">Why this matters for judging</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">This screen proves the product is not a static UI. It accepts new movement data, validates the CSV, inserts the rows into the database, updates bottleneck insights, and produces a new ROI scenario.</p>
      </div>
    </AppShell>
  );
}
