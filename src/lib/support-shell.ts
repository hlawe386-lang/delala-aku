import { Bell, LifeBuoy, MessageSquare, Settings } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function supportStaffShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const nav: NavItem[] = [
    { href: "/support", label: t.support.title, icon: LifeBuoy },
    { href: "/messages", label: t.messaging.title, icon: MessageSquare },
    { href: "/notifications", label: t.notifyPage.title, icon: Bell },
    { href: "/settings", label: t.verification.settings, icon: Settings },
  ];
  return { t, nav };
}
