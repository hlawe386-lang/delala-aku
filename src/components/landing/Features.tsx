import {
  BrainCircuit,
  FileSignature,
  Headset,
  Wallet,
} from "lucide-react";
import type { Dict } from "@/lib/i18n";

const items = [
  { icon: BrainCircuit, key: "matching", n: "01" },
  { icon: FileSignature, key: "contracts", n: "02" },
  { icon: Wallet, key: "payments", n: "03" },
  { icon: Headset, key: "support", n: "04" },
] as const;

export default function Features({ t }: { t: Dict }) {
  const f = t.features;
  return (
    <section id="about" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-black tracking-tight text-brand-950">
            {f.heading}
          </h2>
          <p className="mt-3 text-stone-500">{f.subheading}</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, key, n }) => (
            <div
              key={key}
              className="group card-premium relative overflow-hidden rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-950/10"
            >
              <span className="absolute right-4 top-3 text-4xl font-black text-brand-50 transition group-hover:text-gold-100">
                {n}
              </span>
              <span className="icon-pop inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-800 text-gold-400 transition group-hover:bg-gold-400 group-hover:text-brand-950">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-extrabold text-brand-950">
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
