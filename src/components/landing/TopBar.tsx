import Link from "next/link";
import { Bell, HelpCircle } from "lucide-react";
import LanguageToggle from "@/components/LanguageToggle";
import type { Dict, Lang } from "@/lib/i18n";

export default function TopBar({ t, lang }: { t: Dict; lang: Lang }) {
  return (
    <div className="bg-emerald-950 text-emerald-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-sm sm:px-6">
        <p className="hidden items-center gap-2 sm:flex">
          <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
          {t.tagline}
        </p>
        <div className="flex items-center gap-3">
          <LanguageToggle lang={lang} />
          <Link
            href="/login"
            aria-label="Notifications"
            className="rounded-full p-1.5 hover:bg-white/10"
          >
            <Bell className="h-4 w-4" />
          </Link>
          <a
            href="mailto:info@delala.et"
            aria-label="Help"
            className="rounded-full p-1.5 hover:bg-white/10"
          >
            <HelpCircle className="h-4 w-4" />
          </a>
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-emerald-950">
              ደ
            </span>
            <span className="hidden text-xs font-medium sm:inline">
              Delala User
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
