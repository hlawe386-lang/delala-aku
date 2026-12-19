export type PendingWorker = {
  id: number;
  name: string;
  profession: string;
  submitted: string;
};

export type PendingEmployer = {
  id: number;
  company: string;
  businessType: string;
  submitted: string;
};

export const pendingWorkers: PendingWorker[] = [
  { id: 1, name: "Mulugeta Ayele", profession: "Construction", submitted: "Apr 28, 2025" },
  { id: 2, name: "Aster Mengistu", profession: "Cleaner", submitted: "Apr 27, 2025" },
  { id: 3, name: "Haile Gebresilassie", profession: "Driver", submitted: "Apr 26, 2025" },
  { id: 4, name: "Berhanu Tesfaye", profession: "Carpenter", submitted: "Apr 25, 2025" },
  { id: 5, name: "Shewit Desta", profession: "Hotel Helper", submitted: "Apr 24, 2025" },
];

export const pendingEmployers: PendingEmployer[] = [
  { id: 1, company: "Axum Hotel", businessType: "Hotel", submitted: "Apr 28, 2025" },
  { id: 2, company: "Axum Construction", businessType: "Construction", submitted: "Apr 27, 2025" },
  { id: 3, company: "Abyssinia Trading", businessType: "Trading", submitted: "Apr 26, 2025" },
  { id: 4, company: "Axum Transport", businessType: "Transport", submitted: "Apr 25, 2025" },
  { id: 5, company: "Tigray Agro", businessType: "Agriculture", submitted: "Apr 24, 2025" },
];

export const verificationFeed = [
  {
    id: 1,
    kind: "approved" as const,
    actor: "Worker",
    name: "Mulugeta Ayele",
    time: "Apr 28, 10:45 AM",
  },
  {
    id: 2,
    kind: "approved" as const,
    actor: "Employer",
    name: "Axum Hotel",
    time: "Apr 28, 09:30 AM",
  },
  {
    id: 3,
    kind: "docs" as const,
    actor: "Worker",
    name: "Berhanu Tesfaye",
    time: "Apr 28, 08:20 AM",
  },
  {
    id: 4,
    kind: "verified" as const,
    actor: "Broker",
    name: "Fitsum Tesfay",
    time: "Apr 27, 05:15 PM",
  },
  {
    id: 5,
    kind: "new" as const,
    actor: "Employer",
    name: "",
    time: "Apr 27, 04:50 PM",
  },
];
