import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export type LegalSection = { heading: string; body: string[] };

export default function LegalDoc({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="border-b border-brand-100 bg-white/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-lg font-bold text-gold-300">
              ደ
            </span>
            <span className="text-lg font-extrabold text-brand-950">DELALA</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-brand-950">{title}</h1>
        <p className="mt-2 text-sm text-stone-400">Last updated: {updated}</p>
        <div className="mt-8 space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-lg font-bold text-brand-900">{s.heading}</h2>
              <div className="mt-3 space-y-3">
                {s.body.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-stone-600">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-12 rounded-2xl border border-brand-100 bg-brand-50/60 p-5 text-sm text-stone-600">
          Questions about this policy? Contact us at{" "}
          <a href="tel:+251940140007" className="font-bold text-brand-700">
            +251-940-140-007
          </a>{" "}
          or via{" "}
          <a
            href="https://t.me/alemu_tesfay"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-brand-700"
          >
            Telegram @alemu_tesfay
          </a>
          .
        </div>
      </main>
    </div>
  );
}
