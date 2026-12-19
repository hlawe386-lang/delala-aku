import {
  BarChart3,
  Briefcase,
  CalendarClock,
  FileSignature,
  PlusCircle,
  Settings,
  Star,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import type { NavItem } from "@/components/app/AppShell";

export function recruitmentShell(lang: Lang) {
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.recruitment;
  const nav: NavItem[] = [
    { href: "/recruitment", label: r.myJobs, icon: Briefcase },
    { href: "/recruitment/post-job", label: r.postNewJob, icon: PlusCircle },
    { href: "/recruitment/applicants", label: r.applicants, icon: Users },
    { href: "/recruitment/interviews", label: r.interviews, icon: CalendarClock },
    { href: "/recruitment/shortlist", label: r.shortlist, icon: Star },
    { href: "/recruitment/hire", label: r.hireWorkers, icon: UserCheck },
    { href: "/recruitment/contracts", label: r.contracts, icon: FileSignature },
    { href: "/recruitment/payments", label: r.payments, icon: Wallet },
    { href: "/recruitment/reports", label: r.reports, icon: BarChart3 },
    { href: "/settings", label: r.settings, icon: Settings },
  ];
  return { t, r, nav };
}
