import {
  AlertTriangle,
  BarChart3,
  Bell,
  FileSignature,
  FileText,
  LayoutGrid,
  LifeBuoy,
  MessageSquare,
  ScrollText,
  Search,
  User,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function workerShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const w = t.worker;
  const nav: NavItem[] = [
    { href: "/worker", label: w.dashboard, icon: LayoutGrid },
    { href: "/worker/jobs", label: w.jobSearch, icon: Search },
    { href: "/worker/profile", label: w.myProfile, icon: User },
    { href: "/worker/applications", label: w.myApplications, icon: FileText },
    { href: "/worker/contracts", label: w.myContracts, icon: FileSignature },
    { href: "/notifications", label: w.notifications, icon: Bell },
    { href: "/messages", label: w.messages, icon: MessageSquare },
    { href: "/support", label: t.support.title, icon: LifeBuoy },
    { href: "/agreements", label: t.agreements.title, icon: ScrollText },
    { href: "/complaints", label: t.complaints.title, icon: AlertTriangle },
    { href: "/reports", label: t.reports.title, icon: BarChart3 },
  ];
  return { t, w, nav };
}
