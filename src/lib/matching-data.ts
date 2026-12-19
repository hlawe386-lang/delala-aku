export type MatchedCandidate = {
  id: number;
  name: string;
  skills: string;
  score: number;
};

export const matchedCandidates: MatchedCandidate[] = [
  { id: 1, name: "Mulugeta Ayele", skills: "Construction", score: 98 },
  { id: 2, name: "Aster Mengistu", skills: "Construction", score: 95 },
  { id: 3, name: "Hailu Gebresilassie", skills: "Construction", score: 93 },
  { id: 4, name: "Berket Tesfaye", skills: "Construction", score: 91 },
];

export const skillsDemand = [
  { skill: "Construction", pct: 35 },
  { skill: "Hospitality", pct: 25 },
  { skill: "Cleaning", pct: 20 },
  { skill: "Driver", pct: 12 },
  { skill: "Others", pct: 5 },
];

export const matchingActivity = [
  {
    id: 1,
    kind: "shortlisted" as const,
    name: "Aster Mengistu",
    time: "Apr 28, 2025 — 08:30 AM",
  },
  {
    id: 2,
    kind: "job" as const,
    name: "Construction Worker",
    time: "Apr 28, 2025 — 09:30 AM",
  },
  {
    id: 3,
    kind: "hired" as const,
    name: "Haile Gebresilassie",
    time: "Apr 27, 2025 — 04:15 PM",
  },
];

export const matchFunnel = [
  { key: "matched", count: 289, pct: 100 },
  { key: "shortlisted", count: 24, pct: 8 },
  { key: "interviews", count: 8, pct: 3 },
] as const;

export type CommissionRow = {
  id: number;
  jobTitle: string;
  worker: string;
  employer: string;
  commission: string;
  status: "paid" | "pending";
};

export const commissionRows: CommissionRow[] = [
  {
    id: 1,
    jobTitle: "Construction Worker",
    worker: "Mulugeta Tesfaye",
    employer: "Axum Construction PLC",
    commission: "ETB 3,000",
    status: "paid",
  },
  {
    id: 2,
    jobTitle: "Hotel Helper",
    worker: "Aster Mengistu",
    employer: "Axum Hotel",
    commission: "ETB 2,500",
    status: "paid",
  },
  {
    id: 3,
    jobTitle: "Cleaner",
    worker: "Haile Gebresilassie",
    employer: "Axum Municipality",
    commission: "ETB 2,000",
    status: "pending",
  },
  {
    id: 4,
    jobTitle: "Waiter",
    worker: "Berket Tesfaye",
    employer: "Mekelle Restaurant",
    commission: "ETB 2,000",
    status: "paid",
  },
  {
    id: 5,
    jobTitle: "Driver",
    worker: "Shewit Desta",
    employer: "Axum Transport",
    commission: "ETB 3,000",
    status: "paid",
  },
];

export const paymentHistory = [
  { id: 1, date: "Apr 28, 2025", amount: "8,500", status: "pending" as const },
  { id: 2, date: "Apr 27, 2025", amount: "5,000", status: "paid" as const },
  { id: 3, date: "Apr 26, 2025", amount: "6,000", status: "paid" as const },
  { id: 4, date: "Apr 25, 2025", amount: "7,300", status: "paid" as const },
  { id: 5, date: "Apr 23, 2025", amount: "4,500", status: "paid" as const },
];
