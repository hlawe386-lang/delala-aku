import Link from "next/link";
import { MapPin, Phone, Send } from "lucide-react";
import type { Dict } from "@/lib/i18n";

const linkHrefs: Record<string, string> = {
  about: "/about",
  careers: "/register",
  contact: "tel:+251940140007",
  blog: "/jobs",
  findJobs: "/jobs",
  myApplications: "/worker/applications",
  payments: "/worker/contracts",
  profile: "/worker/profile",
  postJob: "/employer/post-job",
  findWorkers: "/matching",
  pricing: "/commissions",
  dashboard: "/employer",
};

const columns = [
  {
    title: "company",
    links: ["about", "careers", "contact", "blog"],
  },
  {
    title: "workers",
    links: ["findJobs", "myApplications", "payments", "profile"],
  },
  {
    title: "employers",
    links: ["postJob", "findWorkers", "pricing", "dashboard"],
  },
] as const;

export default function Footer({ t }: { t: Dict }) {
  const f = t.footer;
  return (
    <footer id="contact" className="bg-brand-950 text-brand-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400 text-xl font-black text-brand-950 shadow-sm">
                ደ
              </span>
              <span>
                <span className="block text-lg font-black tracking-tight text-white">
                  DELALA
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-300">
                  {f.tagline}
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200/70">
              {f.desc}
            </p>
            <div className="mt-5 space-y-2 text-sm text-brand-200/80">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-400" />
                Axum, Tigray, Ethiopia
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold-400" />
                +251-940-140-007
              </p>
              <p className="flex items-center gap-2">
                <Send className="h-4 w-4 text-gold-400" />
                @alemu_tesfay
              </p>
              <p className="flex items-center gap-2">
                <span className="flex h-4 w-4 items-center justify-center text-[11px] font-black text-gold-400">
                  f
                </span>
                Delala Axum
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              <a
                href="tel:+251940140007"
                aria-label="Phone"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-brand-100 transition hover:bg-gold-400 hover:text-brand-950"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/alemu_tesfay"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-brand-100 transition hover:bg-gold-400 hover:text-brand-950"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href="https://www.facebook.com/t682wa5cv9"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-black text-brand-100 transition hover:bg-gold-400 hover:text-brand-950"
              >
                f
              </a>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gold-400">
                {f[col.title]}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((key) => (
                  <li key={key}>
                    <Link
                      href={linkHrefs[key] ?? "/"}
                      className="text-sm text-brand-200/75 transition hover:text-white"
                    >
                      {f[key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-brand-300/70 sm:flex-row">
          <p>
            © 2026 DELALA — {f.rights}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="transition hover:text-white">
              {f.terms}
            </Link>
            <Link href="/privacy" className="transition hover:text-white">
              {f.privacy}
            </Link>
            <Link href="/refund" className="transition hover:text-white">
              {f.refund}
            </Link>
          </div>
          <p className="font-medium text-brand-200/80">{f.together}</p>
        </div>
      </div>
    </footer>
  );
}
