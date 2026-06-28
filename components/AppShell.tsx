import Link from 'next/link';
import { DatabaseStatus } from './DatabaseStatus';

const navItems = [
  { href: '/dashboard', label: 'Command Center' },
  { href: '/digital-twin', label: 'Digital Twin' },
  { href: '/ingest', label: 'Data Ingestion' },
  { href: '/insights', label: 'Bottlenecks' },
  { href: '/roi', label: 'ROI Scenarios' },
  { href: '/setup', label: 'Setup' }
];

export function AppShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col bg-ink px-5 py-6 text-white lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan text-xl font-black text-white">S</div>
          <div>
            <p className="text-lg font-black tracking-tight">SpineOps AI</p>
            <p className="text-xs text-slate-300">Robot-ready digital twin OS</p>
          </div>
        </Link>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-3xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">Hackathon Stack</p>
          <p className="mt-2 text-sm text-slate-200">Next.js on Vercel + Aurora PostgreSQL as the operational system of record.</p>
        </div>
      </aside>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/90 px-5 py-4 backdrop-blur lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cobalt">Industrial AI Operating System</p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">{title}</h1>
              <p className="mt-1 max-w-3xl text-sm text-slate-600">{subtitle}</p>
            </div>
            <DatabaseStatus />
          </div>
        </header>
        <div className="px-5 py-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
