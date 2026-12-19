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
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50 to-white">
      <header className="border-b border-emerald-100 bg-white/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-lg font-bold text-amber-300">
              ደ
            </span>
            <span>
              <span className="block text-base font-extrabold leading-tight text-emerald-950">
                DELALA
              </span>
              <span className="block text-[10px] font-medium text-emerald-600">
                {logo}
              </span>
            </span>
          </div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">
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
  "w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";
