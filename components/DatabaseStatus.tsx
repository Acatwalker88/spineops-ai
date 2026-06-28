import { hasDatabase } from '@/lib/db';

export function DatabaseStatus() {
  const connected = hasDatabase();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-mint' : 'bg-amber'}`} />
        <span className="font-semibold text-slate-800">{connected ? 'Aurora PostgreSQL mode' : 'Demo data mode'}</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">{connected ? 'DATABASE_URL detected' : 'Add DATABASE_URL before final submission'}</p>
    </div>
  );
}
