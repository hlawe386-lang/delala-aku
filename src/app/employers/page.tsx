export const instant = false;

import { cookies } from "next/headers";
import { ArrowUpRight, BadgeCheck, Building2, MapPin } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import Navbar from "@/components/landing/Navbar";
import TopBar from "@/components/landing/TopBar";
import Footer from "@/components/landing/Footer";
import { getPublicEmployers } from "@/lib/queries";

export default async function EmployersPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const employers = await getPublicEmployers();

  return (
    <>
      <TopBar t={t} lang={lang} />
      <Navbar t={t} />
      <main className="flex-1 bg-stone-50 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h1 className="text-3xl font-extrabold text-brand-950">
            {t.nav.employers}
          </h1>
          <p className="mt-2 text-stone-500">
            Verified companies hiring on Delala
          </p>

          {employers.length === 0 ? (
            <p className="mt-10 rounded-2xl border border-brand-100 bg-white p-10 text-center text-sm text-stone-400 shadow-sm">
              No employers registered yet
            </p>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {employers.map((emp) => (
                <div
                  key={emp.id}
                  className="lift-card group relative rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                >
                  <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-stone-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-500" />
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-brand-950">
                        {emp.name}
                      </p>
                      <p className="text-xs text-stone-500">{emp.type}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-stone-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {emp.location}
                    </span>
                    {emp.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 font-bold text-brand-700">
                        <BadgeCheck className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer t={t} />
    </>
  );
}
