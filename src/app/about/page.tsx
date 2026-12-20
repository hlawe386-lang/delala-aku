import Link from "next/link";
import { ArrowLeft, BadgeCheck, Briefcase, FileSignature, Handshake, ShieldCheck, Smartphone, Video } from "lucide-react";
import { getOpenJobs } from "@/lib/queries";

export const instant = false;

const values = [
  {
    icon: BadgeCheck,
    title: "Verified Everyone",
    desc: "Workers, employers and brokers go through ID and document verification before they can operate on the platform.",
  },
  {
    icon: FileSignature,
    title: "Real Contracts",
    desc: "Every placement gets a digital employment contract both parties sign — stored safely on the platform.",
  },
  {
    icon: ShieldCheck,
    title: "Fair Commissions",
    desc: "Brokers earn transparent, recorded commissions. No hidden fees, no surprises.",
  },
  {
    icon: Video,
    title: "Talk Face-to-Face",
    desc: "Built-in voice and video calls let workers and employers interview each other before committing.",
  },
];

const steps = [
  { n: "1", title: "Workers register & get verified", desc: "Create a profile with your skills and documents — our officers verify your ID." },
  { n: "2", title: "Employers post jobs", desc: "Companies describe the role, salary and requirements in minutes." },
  { n: "3", title: "Match, interview & sign", desc: "Apply, chat or video-call, then sign a digital contract when hired." },
];

export default async function AboutPage() {
  const jobs = await getOpenJobs();

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="border-b border-brand-100 bg-white/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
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

      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-700">
            <Smartphone className="h-3.5 w-3.5" />
            Axum, Tigray, Ethiopia
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-brand-950 sm:text-4xl">
            About Delala — the labor bridge of Axum
          </h1>
          <p className="mt-4 text-base leading-relaxed text-stone-600">
            Delala connects verified workers with real employers through a
            trusted brokerage model. We were built to replace unreliable
            middlemen with transparent contracts, verified identities, and
            fair recorded commissions — so every job seeker in Axum can find
            honest work, and every employer can hire with confidence.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-800 text-gold-400">
                <v.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-brand-950">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{v.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-3xl bg-brand-950 p-8 text-center sm:p-12">
          <Handshake className="mx-auto h-10 w-10 text-gold-400" />
          <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
            How a placement works
          </h2>
          <div className="mx-auto mt-8 grid max-w-3xl gap-6 text-left sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-400 text-sm font-black text-brand-950">
                  {s.n}
                </span>
                <h3 className="mt-3 font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-200/80">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-gold-400 px-6 py-3 text-sm font-black text-brand-950 transition hover:bg-gold-300"
            >
              Join Delala
            </Link>
            <Link
              href="/jobs"
              className="rounded-xl bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Browse {jobs.length} open jobs
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-brand-100 bg-white p-6 text-center">
            <Briefcase className="mx-auto h-7 w-7 text-brand-600" />
            <p className="mt-3 text-3xl font-black text-brand-950">{jobs.length}+</p>
            <p className="mt-1 text-sm font-semibold text-stone-500">Jobs posted in Axum</p>
          </div>
          <div className="rounded-2xl border border-brand-100 bg-white p-6 text-center">
            <BadgeCheck className="mx-auto h-7 w-7 text-brand-600" />
            <p className="mt-3 text-3xl font-black text-brand-950">3</p>
            <p className="mt-1 text-sm font-semibold text-stone-500">User roles verified</p>
          </div>
          <div className="rounded-2xl border border-brand-100 bg-white p-6 text-center">
            <Video className="mx-auto h-7 w-7 text-brand-600" />
            <p className="mt-3 text-3xl font-black text-brand-950">24/7</p>
            <p className="mt-1 text-sm font-semibold text-stone-500">Messaging & video calls</p>
          </div>
        </div>

        <p className="mt-12 text-center text-sm text-stone-400">
          Questions? Call{" "}
          <a href="tel:+251940140007" className="font-bold text-brand-700">+251-940-140-007</a>{" "}
          or message us on{" "}
          <a href="https://t.me/alemu_tesfay" target="_blank" rel="noreferrer" className="font-bold text-brand-700">Telegram</a>.
        </p>
      </main>
    </div>
  );
}
