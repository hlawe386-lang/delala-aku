"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function MobileMenu({
  links,
  login,
  register,
  postJob,
}: {
  links: { href: string; label: string }[];
  login: string;
  register: string;
  postJob: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Menu"
        onClick={() => setOpen((v) => !v)}
        className="rounded-lg p-2 text-brand-900 transition hover:bg-brand-50"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <div className="menu-in absolute inset-x-0 top-full border-b border-brand-100 bg-white px-4 pb-5 pt-2 shadow-xl">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href + l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-brand-50 hover:text-brand-800"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-stone-100 pt-4">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-brand-200 px-4 py-2.5 text-center text-sm font-bold text-brand-800"
            >
              {login}
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-gold-400 px-4 py-2.5 text-center text-sm font-bold text-brand-950"
            >
              {register}
            </Link>
            <Link
              href="/post-job"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-brand-700 px-4 py-2.5 text-center text-sm font-bold text-white"
            >
              {postJob}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
