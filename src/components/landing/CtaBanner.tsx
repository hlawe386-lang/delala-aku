import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dict } from "@/lib/i18n";

export default function CtaBanner({ t }: { t: Dict }) {
  return (
    <section className="bg-emerald-900 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {t.cta.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-emerald-100/80">
          {t.cta.subheading}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-7 py-3 text-sm font-bold text-emerald-950 shadow-lg transition hover:bg-amber-300"
          >
            {t.cta.findWork}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/post-job"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-white/40 px-7 py-3 text-sm font-bold text-white transition hover:bg-white/10"
          >
            {t.cta.hireTalent}
          </Link>
        </div>
      </div>
    </section>
  );
}
