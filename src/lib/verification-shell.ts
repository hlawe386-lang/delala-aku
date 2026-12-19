import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Cog,
  FileText,
  LayoutGrid,
  LifeBuoy,
  MapPin,
  MessageSquare,
  ScrollText,
  Settings,
  ShieldCheck,
  Star,
  UserX,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function verificationShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const v = t.verification;
  const nav: NavItem[] = [
    { href: "/verification", label: v.dashboard, icon: LayoutGrid },
    { href: "/verification/employers", label: v.verifyEmployers, icon: Building2 },
    { href: "/verification/brokers", label: v.verifyBrokers, icon: Star },
    { href: "/verification/pending", label: v.pendingReviews, icon: FileText },
    { href: "/verification/rejected", label: v.rejectedRecords, icon: UserX },
    { href: "/reports", label: v.tabs.reports, icon: BarChart3 },
    { href: "/settings", label: v.settings, icon: Settings },
    { href: "/messages", label: t.messaging.title, icon: MessageSquare },
    { href: "/notifications", label: t.notifyPage.title, icon: Bell },
    { href: "/support", label: t.support.title, icon: LifeBuoy },
    { href: "/agreements", label: t.agreements.title, icon: ScrollText },
    { href: "/complaints", label: t.complaints.title, icon: AlertTriangle },
    { href: "/admin", label: t.admin.title, icon: ShieldCheck },
    { href: "/labor", label: t.labor.title, icon: MapPin },
    { href: "/system", label: t.system.title, icon: Cog },
  ];
  return { t, v, nav };
}
