import Link from 'next/link';
import { DatabaseStatus } from '@/components/DatabaseStatus';

const valueProps = [
  {
    title: 'Find the first automation wedge',
    body: 'SpineOps AI scores each lane by delay, repeatability, and business impact so operators know where robotics should start.'
  },
  {
    title: 'Protect existing workflows',
    body: 'The product augments current warehouse operations instead of forcing teams into a disruptive rip-and-replace rollout.'
  },
  {
    title: 'Turn raw movement data into executive ROI',
    body: 'A simple CSV becomes bottleneck evidence, labor-hour recovery, payback period, and a board-level recommendation.'
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="relative overflow-hidden bg-ink px-6 py-8 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan text-xl font-black">S</div>
            <div>
              <p className="text-lg font-black tracking-tight">SpineOps AI</p>
              <p className="text-xs text-slate-300">Robot-ready digital twin OS</p>
            </div>
          </Link>
          <DatabaseStatus />
        </div>

        <div className="mx-auto grid max-w-7xl gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-cyan-200">Vercel + Aurora PostgreSQL Hackathon Build</p>
            <h1 className="mt-5 max-w-5xl text-5xl font-black tracking-tight md:text-7xl">Turn warehouse movement data into a robot-ready digital twin.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">SpineOps AI helps legacy industrial firms detect bottlenecks, calculate automation ROI, and choose the safest first robotics deployment wedge before spending on hardware.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard" className="rounded-2xl bg-cyan px-6 py-4 text-center text-sm font-black text-white shadow-lg shadow-cyan/20 transition hover:bg-sky-500">Open demo workspace</Link>
              <Link href="/ingest" className="rounded-2xl border border-white/15 bg-white/10 px-6 py-4 text-center text-sm font-black text-white transition hover:bg-white/15">Ingest sample movement data</Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
            <div className="rounded-[1.5rem] bg-white p-5 text-slate-950">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cobalt">Highest risk lane</p>
                  <h2 className="mt-2 text-2xl font-black">Picking → Packing</h2>
                </div>
                <span className="badge status-high">high</span>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">Delay</p><p className="mt-2 text-2xl font-black">45.5m</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">Lost hours</p><p className="mt-2 text-2xl font-black">8.6h</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">ROI gain</p><p className="mt-2 text-2xl font-black">18%</p></div>
              </div>
              <div className="mt-5 rounded-3xl bg-ink p-5 text-white">
                <p className="text-sm font-bold text-cyan-200">Recommendation</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">Pilot AMR-assisted transport between Picking and Packing before automating the full facility.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {valueProps.map((item) => (
            <div key={item.title} className="card p-6">
              <h3 className="text-xl font-black text-slate-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
