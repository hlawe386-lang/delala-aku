import {
  Banknote,
  BarChart3,
  Briefcase,
  FileSignature,
  LayoutGrid,
  Search,
  Settings,
  UserSearch,
  Users,
  Wallet,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function toolsShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const b = t.broker;
  const m = t.matching;
  const c = t.commission;
  const nav: NavItem[] = [
    { href: "/broker", label: b.dashboard, icon: LayoutGrid },
    { href: "/broker/workers", label: b.findWorkers, icon: UserSearch },
    { href: "/broker/jobs", label: b.findJobs, icon: Search },
    { href: "/matching", label: m.matching, icon: Users },
    { href: "/broker/referrals", label: b.myReferrals, icon: Briefcase },
    { href: "/commissions", label: c.commissionManagement, icon: Wallet },
    { href: "/broker/contracts", label: b.contracts, icon: FileSignature },
    { href: "/broker/payments", label: b.payments, icon: Banknote },
    { href: "/broker/reports", label: b.reports, icon: BarChart3 },
    { href: "/settings", label: b.settings, icon: Settings },
  ];
  return { t, b, m, c, nav };
}
