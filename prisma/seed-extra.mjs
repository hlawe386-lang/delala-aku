// Adds realistic extra jobs and refreshes stale demo deadlines.
// Non-destructive: only updates deadlines/status and inserts new jobs.
// Run: node --env-file=.env prisma/seed-extra.mjs
import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const FUTURE = [
  new Date("2027-01-15"), new Date("2027-01-20"), new Date("2027-01-25"),
  new Date("2027-02-01"), new Date("2027-02-05"), new Date("2027-02-10"),
  new Date("2027-02-15"), new Date("2027-02-20"), new Date("2027-02-28"),
  new Date("2027-03-05"),
];

async function main() {
  const password = await bcrypt.hash("demo1234", 10);

  // Extra employers for job-board variety
  const employers = [];
  for (const e of [
    {
      phone: "+251911000222",
      fullName: "Abreha International Hotel",
      companyName: "Abreha International Hotel",
      businessType: "Hospitality",
      tin: "TIN-HOTEL-01",
      address: "Axum, Tigray",
    },
    {
      phone: "+251911000333",
      fullName: "Selam General School",
      companyName: "Selam General School",
      businessType: "Education",
      tin: "TIN-SCHOOL-02",
      address: "Axum, Tigray",
    },
    {
      phone: "+251911000444",
      fullName: "Girma Trading PLC",
      companyName: "Girma Trading PLC",
      businessType: "Retail & Trade",
      tin: "TIN-TRADE-03",
      address: "Mekelle, Tigray",
    },
  ]) {
    const u = await prisma.user.upsert({
      where: { phone: e.phone },
      update: {},
      create: {
        phone: e.phone,
        passwordHash: password,
        fullName: e.fullName,
        role: "EMPLOYER",
        employerProfile: {
          create: {
            companyName: e.companyName,
            businessType: e.businessType,
            tin: e.tin,
            address: e.address,
            contactPerson: e.fullName,
          },
        },
      },
      include: { employerProfile: true },
    });
    employers.push(u);
  }

  const axumConst = await prisma.user.findUnique({ where: { phone: "+251911123456" } });
  const hotel = employers[0];
  const school = employers[1];
  const trade = employers[2];

  // Refresh existing demo jobs so they aren't expired
  const refreshed = await prisma.job.updateMany({
    where: { status: { in: ["OPEN", "EXPIRED"] } },
    data: { status: "OPEN" },
  });
  const existing = await prisma.job.findMany({ select: { id: true } });
  for (let i = 0; i < existing.length; i++) {
    await prisma.job.update({
      where: { id: existing[i].id },
      data: { deadline: FUTURE[i % FUTURE.length] },
    });
  }

  const newJobs = [
    { title: "Mason (ደራጌ)", category: "Construction", profession: "Construction", location: "Axum", salaryMin: 10000, salaryMax: 14000, requiredWorkers: 8, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Masonry, concrete work", educationReq: "Primary", experienceReq: 2, employerId: axumConst?.id, deadline: FUTURE[0], description: "Experienced mason needed for residential and commercial construction in Axum." },
    { title: "Waiter / Waitress", category: "Hospitality", profession: "Hospitality", location: "Axum", salaryMin: 6000, salaryMax: 8000, requiredWorkers: 6, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Customer service, Amharic/Tigrinya", educationReq: "Secondary", experienceReq: 1, employerId: hotel.id, deadline: FUTURE[1], description: "Front-of-house waiter for hotel restaurant and events." },
    { title: "Primary School Teacher", category: "Education", profession: "Education", location: "Axum", salaryMin: 12000, salaryMax: 16000, requiredWorkers: 4, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Teaching, classroom management", educationReq: "Diploma/Bachelor", experienceReq: 2, employerId: school.id, deadline: FUTURE[2], description: "Qualified primary teacher for grades 1–6." },
    { title: "Sales Assistant", category: "Retail", profession: "Retail", location: "Axum", salaryMin: 7000, salaryMax: 9000, requiredWorkers: 5, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Sales, cash handling", educationReq: "Secondary", experienceReq: 1, employerId: trade.id, deadline: FUTURE[3], description: "Retail sales and customer service in our Axum branch." },
    { title: "Security Guard", category: "Security", profession: "Security", location: "Axum", salaryMin: 6500, salaryMax: 8000, requiredWorkers: 10, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Security procedures, vigilance", educationReq: "Primary", experienceReq: 1, employerId: axumConst?.id, deadline: FUTURE[4], description: "Day and night security for construction sites and compounds." },
    { title: "Accountant", category: "Finance", profession: "Accounting", location: "Mekelle", salaryMin: 15000, salaryMax: 22000, requiredWorkers: 2, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Accounting, Excel, VAT", educationReq: "Bachelor", experienceReq: 3, employerId: trade.id, deadline: FUTURE[5], description: "Full-cycle bookkeeping and payroll for trading company." },
    { title: "Delivery Driver", category: "Transport", profession: "Transport", location: "Axum", salaryMin: 8000, salaryMax: 10000, requiredWorkers: 3, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Driving license, local routes", educationReq: "Secondary", experienceReq: 2, employerId: trade.id, deadline: FUTURE[6], description: "Light vehicle deliveries across Axum and Mekelle." },
    { title: "Hotel Cleaner", category: "Housekeeping", profession: "Cleaning", location: "Axum", salaryMin: 5500, salaryMax: 7000, requiredWorkers: 8, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Cleaning, punctuality", educationReq: "Primary", experienceReq: 0, employerId: hotel.id, deadline: FUTURE[7], description: "Room and public-area cleaning for hotel guests." },
    { title: "Farm Worker ( seasonal )", category: "Agriculture", profession: "Agriculture", location: "Shire", salaryMin: 5000, salaryMax: 7000, requiredWorkers: 25, employmentType: "Temporary", paymentFrequency: "Weekly", requiredSkills: "Farm work, stamina", educationReq: "Primary", experienceReq: 0, employerId: axumConst?.id, deadline: FUTURE[8], description: "Seasonal planting and harvesting on commercial farm." },
    { title: "Cashier", category: "Retail", profession: "Retail", location: "Axum", salaryMin: 8000, salaryMax: 11000, requiredWorkers: 3, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Cash handling, POS", educationReq: "Secondary", experienceReq: 1, employerId: trade.id, deadline: FUTURE[9], description: "Front counter cashier with POS experience preferred." },
    { title: "Plumber", category: "Construction", profession: "Construction", location: "Adigrat", salaryMin: 11000, salaryMax: 15000, requiredWorkers: 4, employmentType: "Contract", paymentFrequency: "Project", requiredSkills: "Plumbing, pipe fitting", educationReq: "TVET", experienceReq: 3, employerId: axumConst?.id, deadline: FUTURE[0], description: "Plumbing works for residential and institutional projects." },
    { title: "Receptionist", category: "Administration", profession: "Administration", location: "Axum", salaryMin: 9000, salaryMax: 12000, requiredWorkers: 2, employmentType: "Full-time", paymentFrequency: "Monthly", requiredSkills: "Customer service, Amharic/Tigrinya/English", educationReq: "Diploma", experienceReq: 2, employerId: hotel.id, deadline: FUTURE[2], description: "Front desk and visitor management for hotel." },
  ];

  let created = 0;
  for (const j of newJobs) {
    const exists = await prisma.job.findFirst({ where: { title: j.title, employerId: j.employerId ?? null } });
    if (exists) continue;
    const { employerId, ...data } = j;
    await prisma.job.create({
      data: {
        ...data,
        employerId: employerId ?? null,
        jobNumber: `JOB-${String(Math.floor(1000 + Math.random() * 9000))}`,
        status: "OPEN",
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 20) * 86400000),
      },
    });
    created++;
  }

  // Mark demo employers as verified for realistic badges
  await prisma.employerProfile.updateMany({ data: { verified: true } });

  const counts = {
    users: await prisma.user.count(),
    jobs: await prisma.job.count(),
    openJobs: await prisma.job.count({ where: { status: "OPEN" } }),
    employers: await prisma.user.count({ where: { role: "EMPLOYER" } }),
  };
  console.log(`Refreshed deadlines on ${existing.length} jobs, added ${created} new jobs.`);
  console.log(counts);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
