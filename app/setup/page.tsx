import { AppShell } from '@/components/AppShell';
import { hasDatabase } from '@/lib/db';

export default function SetupPage() {
  const connected = hasDatabase();

  return (
    <AppShell title="Submission Setup" subtitle="Final connection and proof steps before the Devpost submission.">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Database status</p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">{connected ? 'Aurora PostgreSQL connected' : 'Demo mode active'}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">{connected ? 'The app detected DATABASE_URL and will read/write to your AWS database.' : 'Add DATABASE_URL from Vercel Marketplace or AWS Aurora PostgreSQL before final submission.'}</p>
          <form action="/api/init" method="post" className="mt-5">
            <button className="rounded-2xl bg-cobalt px-5 py-3 text-sm font-black text-white hover:bg-blue-700">Seed demo database</button>
          </form>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Final evidence checklist</p>
          <ol className="mt-3 space-y-3 text-sm text-slate-700">
            <li><strong>1.</strong> Add DATABASE_URL in Vercel environment variables.</li>
            <li><strong>2.</strong> Redeploy the project.</li>
            <li><strong>3.</strong> Open /setup and seed the database.</li>
            <li><strong>4.</strong> Open /ingest and save new CSV events.</li>
            <li><strong>5.</strong> Screenshot the AWS/Vercel database table usage for Devpost.</li>
          </ol>
        </div>
      </div>
    </AppShell>
  );
}
