'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

function CelebrityContent() {
  const params = useParams();
  const slug = params.slug as string;

  const [celebrity, setCelebrity] = useState<any>(null);
  const [appearances, setAppearances] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    async function loadData() {
      const { data: celeb } = await supabase
        .from('celebrities')
        .select('*')
        .eq('slug', slug)
        .single();

      if (celeb) {
        setCelebrity(celeb);
        const { data: events } = await supabase
          .from('appearances')
          .select('*')
          .eq('celebrity_id', celeb.id)
          .order('event_date', { ascending: true });
        setAppearances(events || []);
      }
    }
    if (slug) loadData();
  }, [slug]);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setStatus('Saving alert...');
    const { error } = await supabase.from('subscribers').insert({
      email,
      celebrity_slug: slug,
      city_filter: city || null,
    });

    if (error) {
      setStatus(error.code === '23505' ? 'You are already subscribed for this star!' : 'Error saving alert.');
    } else {
      setStatus(`Alert active! We will email you when ${celebrity?.name} announces a new appearance.`);
      setEmail('');
      setCity('');
    }
  }

  if (!celebrity) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-200 p-10">
        <p>Loading celebrity radar...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-10">
        <Link href="/" className="text-sm text-amber-400 hover:underline">
          ← Back to All Cast & Appearances
        </Link>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            {celebrity.franchise}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-white">
            {celebrity.name} — Upcoming Comic-Con & Event Schedule
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Live appearance tracker for conventions, autograph/photo-op sessions, and film premieres.
          </p>

          <form onSubmit={handleSubscribe} className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
            <h2 className="text-sm font-bold text-white">
              🔔 Get Instant Email Alerts for {celebrity.name}
            </h2>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Your city (optional)"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="sm:w-48 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition"
              >
                Notify Me
              </button>
            </div>
            {status && <p className="mt-2 text-xs text-emerald-400">{status}</p>}
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">
            Confirmed Appearances ({appearances.length})
          </h2>

          {appearances.length > 0 ? (
            appearances.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                    {ev.event_type}
                  </span>
                  <span className="text-xs text-slate-400">{ev.event_date || 'Date TBA'}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">{ev.event_name}</h3>
                <p className="text-sm text-slate-400">📍 {ev.city}</p>
                {ev.ai_summary && <p className="mt-2 text-sm text-slate-300">{ev.ai_summary}</p>}
                <div className="mt-4">
                  <a
                    href={ev.ticket_url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="inline-block rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
                  >
                    Check Ticket Availability →
                  </a>
                </div>
              </div>
            ))
          ) : (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              No confirmed public appearances announced for {celebrity.name} right now. Subscribe above to get notified the second one drops!
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function CelebrityPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-950 text-slate-200 p-10"><p>Loading celebrity radar...</p></main>}>
      <CelebrityContent />
    </Suspense>
  );
}
