import Link from "next/link";
import { AtSign, Mail, MapPin, Phone } from "lucide-react";
import type { Dict } from "@/lib/i18n";

const linkHrefs: Record<string, string> = {
  about: "/",
  careers: "/register",
  contact: "mailto:info@delala.et",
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
    <footer id="contact" className="bg-emerald-950 text-emerald-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-xl font-bold text-emerald-950">
                ደ
              </span>
              <span>
                <span className="block text-lg font-extrabold text-white">
                  DELALA
                </span>
                <span className="block text-[11px] text-emerald-300">
                  {f.tagline}
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-emerald-200/70">
              {f.desc}
            </p>
            <div className="mt-5 space-y-2 text-sm text-emerald-200/80">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-400" />
                Axum, Tigray, Ethiopia
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-amber-400" />
                +251-911-123456
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-400" />
                info@delala.et
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              <a
                href="mailto:info@delala.et"
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-emerald-100 transition hover:bg-amber-400 hover:text-emerald-950"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="tel:+251911123456"
                aria-label="Phone"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-emerald-100 transition hover:bg-amber-400 hover:text-emerald-950"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/delala"
                aria-label="Telegram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-emerald-100 transition hover:bg-amber-400 hover:text-emerald-950"
              >
                <AtSign className="h-4 w-4" />
              </a>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                {f[col.title]}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((key) => (
                  <li key={key}>
                    <Link
                      href={linkHrefs[key] ?? "/"}
                      className="text-sm text-emerald-200/75 transition hover:text-white"
                    >
                      {f[key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-emerald-300/70 sm:flex-row">
          <p>
            © 2026 DELALA — {f.rights}
          </p>
          <p className="font-medium text-emerald-200/80">{f.together}</p>
        </div>
      </div>
    </footer>
  );
}
