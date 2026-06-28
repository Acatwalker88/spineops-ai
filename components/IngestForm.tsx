'use client';

import { useState } from 'react';

const SAMPLE_CSV = `timestamp,asset_id,from_zone,to_zone,duration_min,status
2026-06-27T08:10:00,FORK-01,Receiving,Storage,12,completed
2026-06-27T08:25:00,FORK-03,Storage,Picking,29,delayed
2026-06-27T08:50:00,FORK-02,Picking,Packing,44,delayed
2026-06-27T09:15:00,FORK-04,Picking,Packing,47,delayed
2026-06-27T09:45:00,FORK-01,Packing,Shipping,16,completed`;

export function IngestForm() {
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitCsv() {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch('/api/movement-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv })
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? 'Failed to ingest movement data');
      }

      setMessage(`Inserted ${payload.inserted} movement events. Generated ${payload.insights?.length ?? 0} bottleneck insight(s). Database mode: ${payload.databaseMode ? 'Aurora PostgreSQL' : 'local preview'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">CSV ingestion</p>
          <h2 className="mt-1 text-xl font-black text-slate-950">Paste movement events</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Use this to prove the app is more than a static dashboard. New events are persisted to Aurora PostgreSQL when DATABASE_URL is configured.</p>
        </div>
        <button
          type="button"
          onClick={() => setCsv(SAMPLE_CSV)}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Reset sample
        </button>
      </div>

      <textarea
        value={csv}
        onChange={(event) => setCsv(event.target.value)}
        rows={12}
        className="mt-5 w-full rounded-3xl border border-slate-200 bg-slate-950 p-4 font-mono text-sm text-slate-100 outline-none ring-cobalt/20 focus:ring-4"
      />

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
        <button
          type="button"
          onClick={submitCsv}
          disabled={loading}
          className="rounded-2xl bg-cobalt px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Saving movement data...' : 'Ingest + regenerate insights'}
        </button>
        <p className="text-sm text-slate-500">Required columns: from_zone, to_zone, duration_min, status.</p>
      </div>

      {message ? <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{message}</div> : null}
      {error ? <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</div> : null}
    </div>
  );
}
