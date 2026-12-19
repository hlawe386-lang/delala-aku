import type { ApplicationStatus } from "./worker-data";

export type Applicant = {
  id: number;
  name: string;
  profession: string;
  experience: string;
  appliedOn: string;
  status: ApplicationStatus;
  jobTitle: string;
};

export type EmployerJob = {
  id: number;
  title: string;
  employer: string;
  location: string;
  deadline: string;
  status: "active" | "closed";
};

export type FeedItem = {
  id: number;
  text: string;
  time: string;
  kind: "application" | "hired" | "documents" | "payment" | "general";
};

export const applicants: Applicant[] = [
  {
    id: 1,
    name: "Tekle Hagos",
    profession: "Carpenter",
    experience: "5 Years",
    appliedOn: "Apr 28, 2025",
    status: "shortlisted",
    jobTitle: "Construction Worker",
  },
  {
    id: 2,
    name: "Aster Mengistu",
    profession: "Electrician",
    experience: "4 Years",
    appliedOn: "Apr 28, 2025",
    status: "interview",
    jobTitle: "Hotel Helper",
  },
  {
    id: 3,
    name: "Daniel Tesfaye",
    profession: "Mason",
    experience: "6 Years",
    appliedOn: "Apr 27, 2025",
    status: "pending",
    jobTitle: "Cleaner",
  },
  {
    id: 4,
    name: "Selamawit Abebe",
    profession: "Cleaner",
    experience: "2 Years",
    appliedOn: "Apr 27, 2025",
    status: "interview",
    jobTitle: "Waiter",
  },
  {
    id: 5,
    name: "Haile Gebresilassie",
    profession: "Driver",
    experience: "7 Years",
    appliedOn: "Apr 26, 2025",
    status: "hired",
    jobTitle: "Driver",
  },
];

export const employerJobs: EmployerJob[] = [
  {
    id: 1,
    title: "Construction Worker",
    employer: "Axum Construction PLC",
    location: "Axum",
    deadline: "Apr 30, 2025",
    status: "active",
  },
  {
    id: 2,
    title: "Hotel Helper",
    employer: "Axum Hotel",
    location: "Axum",
    deadline: "Apr 28, 2025",
    status: "active",
  },
  {
    id: 3,
    title: "Cleaner",
    employer: "Axum Municipality",
    location: "Axum",
    deadline: "Apr 27, 2025",
    status: "active",
  },
  {
    id: 4,
    title: "Waiter",
    employer: "Axum Restaurant",
    location: "Axum",
    deadline: "Apr 26, 2025",
    status: "active",
  },
];

export const hiringStages = [
  { key: "applied", count: 56, pct: 100 },
  { key: "shortlisted", count: 24, pct: 43 },
  { key: "interviewed", count: 12, pct: 21 },
  { key: "hired", count: 8, pct: 14 },
] as const;

export const feedItems: FeedItem[] = [
  {
    id: 1,
    kind: "application",
    text: "Aster Mengistu applied for Hotel Helper",
    time: "Today, 09:50 AM",
  },
  {
    id: 2,
    kind: "hired",
    text: "Haile Gebresilassie hired as Driver",
    time: "Apr 27, 04:15 PM",
  },
  {
    id: 3,
    kind: "payment",
    text: "Payment processed: 5,000 ETB",
    time: "Apr 27, 05:20 PM",
  },
  {
    id: 4,
    kind: "application",
    text: "5 new applications received",
    time: "Apr 28, 08:45 AM",
  },
  {
    id: 5,
    kind: "documents",
    text: "Contract signed: Construction Worker",
    time: "Apr 26, 02:10 PM",
  },
];
