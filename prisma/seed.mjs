import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("demo1234", 10);

  // Demo employer
  const employer = await prisma.user.upsert({
    where: { phone: "+251911123456" },
    update: {},
    create: {
      phone: "+251911123456",
      email: "hr@axumconstruction.et",
      passwordHash: password,
      fullName: "Axum Construction PLC",
      role: "EMPLOYER",
      employerProfile: {
        create: {
          companyName: "Axum Construction PLC",
          businessType: "Construction",
          tin: "TIN-001122",
          address: "Axum, Tigray, Ethiopia",
        },
      },
    },
    include: { employerProfile: true },
  });

  // Demo broker
  await prisma.user.upsert({
    where: { phone: "+251922000111" },
    update: {},
    create: {
      phone: "+251922000111",
      passwordHash: password,
      fullName: "Fitsum Tesfay",
      role: "BROKER",
    },
  });

  // Demo officer
  await prisma.user.upsert({
    where: { phone: "+251933000222" },
    update: {},
    create: {
      phone: "+251933000222",
      passwordHash: password,
      fullName: "Verification Officer",
      role: "OFFICER",
    },
  });

  // Demo worker
  const worker = await prisma.user.upsert({
    where: { phone: "+251944000333" },
    update: {},
    create: {
      phone: "+251944000333",
      passwordHash: password,
      fullName: "Mulugeta Ayele",
      role: "WORKER",
      workerProfile: {
        create: {
          occupation: "Construction",
          skills: "Masonry, Carpentry",
          location: "Axum",
          experience: 5,
          idNumber: "ETH-1234-5678",
          verified: true,
        },
      },
    },
  });

  // Verification records
  await prisma.verification.upsert({
    where: { userId: employer.id },
    update: {},
    create: { userId: employer.id, role: "EMPLOYER", status: "PENDING" },
  });
  await prisma.verification.upsert({
    where: { userId: worker.id },
    update: {},
    create: { userId: worker.id, role: "WORKER", status: "APPROVED" },
  });

  const jobs = [
    { title: "Construction Worker", category: "Construction", profession: "Construction", location: "Axum", salaryMin: 8000, salaryMax: 10000, requiredWorkers: 50, deadline: new Date("2025-04-30") },
    { title: "Hotel Helper", category: "Hospitality", profession: "Hospitality", location: "Axum", salaryMin: 7000, salaryMax: 8000, deadline: new Date("2025-04-28") },
    { title: "Cleaner", category: "Cleaning", profession: "Cleaning", location: "Axum", salaryMin: 6000, salaryMax: 7000, deadline: new Date("2025-04-27") },
    { title: "Waiter", category: "Hospitality", profession: "Hospitality", location: "Axum", salaryMin: 5000, salaryMax: 6500, deadline: new Date("2025-04-26") },
    { title: "Electrician", category: "Electrical", profession: "Electrical", location: "Axum", salaryMin: 9000, salaryMax: 12000, deadline: new Date("2025-04-25") },
    { title: "Driver", category: "Transport", profession: "Transport", location: "Axum", salaryMin: 7000, salaryMax: 7000, deadline: new Date("2025-04-24") },
  ];

  for (const j of jobs) {
    await prisma.job.create({
      data: { ...j, employerId: employer.id, status: "OPEN" },
    });
  }

  // A couple of demo applications
  const firstJob = await prisma.job.findFirst({ where: { title: "Construction Worker" } });
  if (firstJob) {
    await prisma.application.upsert({
      where: {
        id: "seed-app-1",
      },
      update: {},
      create: {
        id: "seed-app-1",
        jobId: firstJob.id,
        workerId: worker.id,
        status: "INTERVIEW",
      },
    });
  }

  console.log("Seed complete:");
  console.log("- Employer:  +251911123456 / demo1234");
  console.log("- Broker:    +251922000111 / demo1234");
  console.log("- Officer:   +251933000222 / demo1234");
  console.log("- Worker:    +251944000333 / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
