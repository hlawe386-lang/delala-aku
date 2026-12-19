import Link from "next/link";
import { ArrowRight, ShieldCheck, Users } from "lucide-react";
import type { Dict } from "@/lib/i18n";

export default function CtaBanner({ t }: { t: Dict }) {
  return (
    <section className="relative overflow-hidden bg-brand-900 py-16 sm:py-20">
      <div className="pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-bold text-gold-300">
          <Users className="h-3.5 w-3.5" />
          {t.tagline}
        </span>
        <h2 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
          {t.cta.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-brand-100/80">
          {t.cta.subheading}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-7 py-3.5 text-sm font-black text-brand-950 shadow-lg shadow-gold-500/25 transition hover:bg-gold-300"
          >
            {t.cta.findWork}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/post-job"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
          >
            <ShieldCheck className="h-4 w-4" />
            {t.cta.hireTalent}
          </Link>
        </div>
      </div>
    </section>
  );
}
