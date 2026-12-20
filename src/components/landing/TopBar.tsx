import Link from "next/link";
import { Bell, HelpCircle, MapPin } from "lucide-react";
import LanguageToggle from "@/components/LanguageToggle";
import type { Dict, Lang } from "@/lib/i18n";

export default function TopBar({ t, lang }: { t: Dict; lang: Lang }) {
  return (
    <div className="bg-brand-950 text-brand-100">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs sm:px-6">
        <p className="hidden items-center gap-1.5 sm:flex">
          <MapPin className="h-3 w-3 text-gold-400" />
          <span className="font-medium">{t.tagline}</span>
          <span className="text-brand-400">·</span>
          <span className="text-brand-300">Axum, Tigray, Ethiopia</span>
        </p>
        <div className="flex items-center gap-1 sm:ml-auto">
          <LanguageToggle lang={lang} />
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="icon-pop rounded-full p-1.5 transition hover:bg-white/10"
          >
            <Bell className="h-3.5 w-3.5" />
          </Link>
          <a
            href="tel:+251940140007"
            aria-label="Call us"
            className="icon-pop rounded-full p-1.5 transition hover:bg-white/10"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
