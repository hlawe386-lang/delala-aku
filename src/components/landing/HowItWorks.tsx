import { FileSignature, SearchCheck, UserPlus } from "lucide-react";
import type { Dict } from "@/lib/i18n";

const steps = [
  { icon: UserPlus, t: "s1t", d: "s1d" },
  { icon: SearchCheck, t: "s2t", d: "s2d" },
  { icon: FileSignature, t: "s3t", d: "s3d" },
] as const;

export default function HowItWorks({ t }: { t: Dict }) {
  const h = t.how;
  return (
    <section className="relative overflow-hidden bg-brand-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-black tracking-tight text-brand-950">
            {h.heading}
          </h2>
          <p className="mt-3 text-stone-500">{h.subheading}</p>
        </div>

        <div className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {/* connector line */}
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-brand-200 md:block" />
          {steps.map(({ icon: Icon, t: tk, d: dk }, i) => (
            <div key={tk} className="relative text-center">
              <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-gold-400 shadow-lg shadow-brand-950/20 ring-4 ring-brand-50">
                <Icon className="h-6 w-6" />
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gold-400 text-[11px] font-black text-brand-950">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-brand-950">
                {h[tk]}
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-stone-500">
                {h[dk]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
