import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export default function RegisterShell({
  logo,
  title,
  subtitle,
  backHref,
  backLabel,
  children,
  side,
}: {
  logo: ReactNode;
  title: string;
  subtitle: string;
  backHref: string;
  backLabel: string;
  children: ReactNode;
  side?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-50">
      <header className="border-b border-brand-950/5 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-lg font-black text-gold-400 shadow-sm">
              ደ
            </span>
            <span>
              <span className="block text-base font-black leading-tight tracking-tight text-brand-950">
                DELALA
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-600">
                {logo}
              </span>
            </span>
          </div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-stone-500 transition hover:bg-brand-50 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="card-premium h-fit rounded-3xl p-6 sm:p-8">
          <h1 className="text-2xl font-black tracking-tight text-brand-950 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-stone-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        {side}
      </main>
    </div>
  );
}

export function Field({
  label,
  required,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold text-stone-600">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-200";
