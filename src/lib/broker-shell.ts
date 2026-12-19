import {
  AlertTriangle,
  Banknote,
  BarChart3,
  Bell,
  FileSignature,
  LayoutGrid,
  LifeBuoy,
  MessageSquare,
  ScrollText,
  Search,
  Settings,
  UserSearch,
  Users,
  Wallet,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function brokerShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const b = t.broker;
  const nav: NavItem[] = [
    { href: "/broker", label: b.dashboard, icon: LayoutGrid },
    { href: "/broker/jobs", label: b.findJobs, icon: Search },
    { href: "/broker/workers", label: b.findWorkers, icon: UserSearch },
    { href: "/broker/referrals", label: b.myReferrals, icon: Users },
    { href: "/broker/earnings", label: b.earnings, icon: Wallet },
    { href: "/broker/contracts", label: b.contracts, icon: FileSignature },
    { href: "/broker/payments", label: b.payments, icon: Banknote },
    { href: "/reports", label: b.reports, icon: BarChart3 },
    { href: "/settings", label: b.settings, icon: Settings },
    { href: "/messages", label: t.messaging.title, icon: MessageSquare },
    { href: "/notifications", label: t.notifyPage.title, icon: Bell },
    { href: "/support", label: t.support.title, icon: LifeBuoy },
    { href: "/agreements", label: t.agreements.title, icon: ScrollText },
    { href: "/complaints", label: t.complaints.title, icon: AlertTriangle },
  ];
  return { t, b, nav };
}
