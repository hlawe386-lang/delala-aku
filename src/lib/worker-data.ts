export type WorkerJob = {
  id: string;
  jobNumber?: string;
  title: string;
  category: string;
  employer: string;
  location: string;
  salary: string;
  posted: string;
};

export type ApplicationStatus =
  | "applied"
  | "active"
  | "interview"
  | "pending"
  | "shortlisted"
  | "hired"
  | "rejected";

export type Application = {
  id: string;
  title: string;
  employer: string;
  location?: string;
  status: ApplicationStatus;
  appliedOn: string;
  startDate?: string;
  rejectionReason?: string;
};

export const workerJobs: WorkerJob[] = [
  {
    id: "JB-2042",
    title: "Construction Worker",
    category: "Construction",
    employer: "Axum Construction PLC",
    location: "Axum",
    salary: "8,000 - 10,000 ETB",
    posted: "Apr 30, 2025",
  },
  {
    id: "JB-2041",
    title: "Hotel Helper",
    category: "Hospitality",
    employer: "Axum Hotel",
    location: "Axum",
    salary: "7,000 - 8,000 ETB",
    posted: "Apr 28, 2025",
  },
  {
    id: "JB-2040",
    title: "Cleaner",
    category: "Cleaning",
    employer: "Axum Municipality",
    location: "Axum",
    salary: "6,000 - 7,000 ETB",
    posted: "Apr 27, 2025",
  },
  {
    id: "JB-2039",
    title: "Waiter",
    category: "Hospitality",
    employer: "Axum Restaurant",
    location: "Axum",
    salary: "5,000 - 6,500 ETB",
    posted: "Apr 26, 2025",
  },
  {
    id: "JB-2038",
    title: "Electrician",
    category: "Electrical",
    employer: "Axum Services",
    location: "Axum",
    salary: "9,000 - 12,000 ETB",
    posted: "Apr 25, 2025",
  },
  {
    id: "JB-2037",
    title: "Driver",
    category: "Transport",
    employer: "Axum Transport",
    location: "Axum",
    salary: "7,000 ETB/mo",
    posted: "Apr 24, 2025",
  },
];

export const applications: Application[] = [
  {
    id: "APP-311",
    title: "Construction Worker",
    employer: "Axum Construction PLC",
    status: "active",
    appliedOn: "Apr 25, 2025",
    startDate: "Apr 01, 2025",
  },
  {
    id: "APP-310",
    title: "Hotel Helper",
    employer: "Axum Hotel",
    status: "interview",
    appliedOn: "Apr 23, 2025",
  },
  {
    id: "APP-309",
    title: "Cleaner",
    employer: "Axum Municipality",
    status: "pending",
    appliedOn: "Apr 20, 2025",
    startDate: "Apr 01, 2025",
  },
  {
    id: "APP-308",
    title: "Security Guard",
    employer: "Axum Hotel",
    status: "shortlisted",
    appliedOn: "Apr 18, 2025",
  },
  {
    id: "APP-307",
    title: "Waiter",
    employer: "Axum Restaurant",
    status: "hired",
    appliedOn: "Apr 15, 2025",
    startDate: "Apr 20, 2025",
  },
];
