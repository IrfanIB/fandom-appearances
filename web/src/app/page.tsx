import Link from 'next/link';
import { supabase } from '@/lib/supabase';


export default async function HomePage() {
  const [{ data: celebrities }, { data: appearances }] = await Promise.all([
    supabase.from('celebrities').select('*').order('name'),
    supabase.from('appearances').select('*').order('created_at', { ascending: false }).limit(20),
  ]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <span className="text-xl font-extrabold tracking-tight text-amber-400">
              FandomAppearances
            </span>
            <p className="text-xs text-slate-400">
              AI-Tracked Comic-Con Panels, Premieres & Cast Appearances
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            Live AI Radar
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10 space-y-14">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-8">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Never Miss Your Favorite Sci-Fi & Superhero Cast Live
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Automated alerts for confirmed Comic-Con guest announcements, world premieres, and fan panels. Pick a star below to view upcoming dates or set an instant email alert.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-5">
            Latest Confirmed Appearances ({appearances?.length || 0})
          </h2>

          {appearances && appearances.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {appearances.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-6 hover:border-amber-400/50 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                        {ev.event_type || 'Appearance'}
                      </span>
                      <span className="text-xs text-slate-400">
                        {ev.event_date || 'Date TBA'}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-white">
                      {ev.celebrity_name} — {ev.event_name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      📍 {ev.city || 'Location TBA'} {ev.venue && ev.venue !== 'TBA' ? `(${ev.venue})` : ''}
                    </p>
                    {ev.ai_summary && (
                      <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                        {ev.ai_summary}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-800">
                    <a
                      href={ev.ticket_url}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition"
                    >
                      Check Tickets & Passes →
                    </a>
                    {ev.source_url && (
                      <a
                        href={ev.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-slate-400 hover:text-slate-200 underline"
                      >
                        Source
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
              No upcoming events indexed yet—run your AI scraper to populate live announcements!
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-5">
            Tracked Cast & Set Alerts ({celebrities?.length || 0})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {celebrities?.map((celeb) => (
              <Link
                key={celeb.id}
                href={`/celebrity/${celeb.slug}`}
                className="group rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-amber-400 transition"
              >
                <h3 className="font-bold text-white group-hover:text-amber-400 transition">
                  {celeb.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{celeb.franchise}</p>
                <span className="mt-4 inline-block text-xs font-semibold text-amber-400">
                  View Schedule & Alerts →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
