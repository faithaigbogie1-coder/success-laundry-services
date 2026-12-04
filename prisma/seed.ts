import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../src/generated/prisma/client";
import { starterServices } from "../src/lib/catalog";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL before seeding the database.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  for (const service of starterServices) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: { name: service.name, description: service.description, priceUnit: service.priceUnit },
      create: { ...service, priceNaira: null },
    });
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { role: Role.ADMIN, active: true, passwordHash },
      create: { name: process.env.ADMIN_NAME?.trim() || "Laundry Administrator", email, passwordHash, role: Role.ADMIN },
    });
    console.log(`Admin account ready for ${email}.`);
  } else {
    console.log("No admin account created. Set ADMIN_EMAIL and ADMIN_PASSWORD, then run the seed again.");
  }
  console.log("Starter services are ready. Prices are intentionally unset until you configure them.");
}

main().finally(async () => prisma.$disconnect());
