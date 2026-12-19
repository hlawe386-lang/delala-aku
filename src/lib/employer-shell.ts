import {
  AlertTriangle,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  FileSignature,
  FileText,
  LayoutGrid,
  LifeBuoy,
  MessageSquare,
  ScrollText,
  Settings,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function employerShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const e = t.employerDash;
  const nav: NavItem[] = [
    { href: "/employer", label: e.dashboard, icon: LayoutGrid },
    { href: "/employer/post-job", label: e.postJob, icon: Briefcase },
    { href: "/employer/jobs", label: e.manageJobs, icon: FileText },
    { href: "/employer/applicants", label: e.viewApplicants, icon: Users },
    { href: "/employer/shortlist", label: e.shortlist, icon: Star },
    { href: "/employer/interviews", label: e.interview, icon: CalendarClock },
    { href: "/employer/contracts", label: e.contracts, icon: FileSignature },
    { href: "/employer/payments", label: e.payments, icon: Wallet },
    { href: "/reports", label: e.reports, icon: BarChart3 },
    { href: "/notifications", label: e.notifications, icon: Bell },
    { href: "/messages", label: t.messaging.title, icon: MessageSquare },
    { href: "/support", label: t.support.title, icon: LifeBuoy },
    { href: "/agreements", label: t.agreements.title, icon: ScrollText },
    { href: "/complaints", label: t.complaints.title, icon: AlertTriangle },
    { href: "/employer/profile", label: e.companyProfile, icon: Building2 },
    { href: "/settings", label: e.settings, icon: Settings },
  ];
  return { t, e, nav };
}
