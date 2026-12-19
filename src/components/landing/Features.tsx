import {
  BrainCircuit,
  FileSignature,
  Headset,
  Wallet,
} from "lucide-react";
import type { Dict } from "@/lib/i18n";

const items = [
  { icon: BrainCircuit, key: "matching" },
  { icon: FileSignature, key: "contracts" },
  { icon: Wallet, key: "payments" },
  { icon: Headset, key: "support" },
] as const;

export default function Features({ t }: { t: Dict }) {
  const f = t.features;
  return (
    <section id="about" className="bg-emerald-50/60 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950">
            {f.heading}
          </h2>
          <p className="mt-3 text-stone-500">{f.subheading}</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, key }) => (
            <div
              key={key}
              className="group rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-amber-300 transition group-hover:bg-amber-400 group-hover:text-emerald-950">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-emerald-950">
                {f[key].title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">
                {f[key].desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
