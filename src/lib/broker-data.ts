export type Referral = {
  id: number;
  jobTitle: string;
  employer: string;
  status: "placed" | "inProcess" | "pending" | "hired";
  date: string;
};

export const referrals: Referral[] = [
  {
    id: 1,
    jobTitle: "Construction Worker",
    employer: "Axum Construction PLC",
    status: "placed",
    date: "Apr 28, 2025",
  },
  {
    id: 2,
    jobTitle: "Hotel Helper",
    employer: "Axum Hotel",
    status: "hired",
    date: "Apr 20, 2025",
  },
  {
    id: 3,
    jobTitle: "Cleaner",
    employer: "Axum Municipality",
    status: "inProcess",
    date: "Apr 24, 2025",
  },
  {
    id: 4,
    jobTitle: "Waiter",
    employer: "Axum Restaurant",
    status: "pending",
    date: "Apr 22, 2025",
  },
  {
    id: 5,
    jobTitle: "Security Guard",
    employer: "Axum Hotel",
    status: "inProcess",
    date: "Apr 20, 2025",
  },
];

export const brokerActivity = [
  {
    id: 1,
    kind: "job" as const,
    text: "Construction Worker — Axum Construction PLC",
    time: "Apr 28, 09:30",
  },
  {
    id: 2,
    kind: "applications" as const,
    count: 5,
    time: "Apr 28, 08:45",
  },
  {
    id: 3,
    kind: "payment" as const,
    amount: "ETB 1,200",
    time: "Apr 27, 17:20",
  },
  {
    id: 4,
    kind: "contract" as const,
    text: "Construction Worker",
    time: "Apr 26, 14:10",
  },
];
