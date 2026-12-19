import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const brokers = await prisma.user.findMany({ where: { role: "BROKER" }, include: { brokerProfile: true } });
let n = await prisma.brokerProfile.count();
for (const b of brokers) {
  if (b.brokerProfile) continue;
  n += 1;
  await prisma.brokerProfile.create({
    data: { userId: b.id, brokerCode: `DLB-${String(n).padStart(3, "0")}` },
  });
  console.log("created profile for", b.fullName);
}
// backfill refCodes
const refs = await prisma.referral.findMany({ where: { refCode: null }, orderBy: { createdAt: "asc" } });
for (let i = 0; i < refs.length; i++) {
  await prisma.referral.update({ where: { id: refs[i].id }, data: { refCode: `REF-${String(i + 1).padStart(3, "0")}` } });
}
console.log("done. brokers:", brokers.length, "refs backfilled:", refs.length);
await prisma.$disconnect();
