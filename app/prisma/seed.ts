import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@team-intelligence.local";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log(`Seed: admin user already exists (id=${existing.id})`);
    return;
  }

  // Use SEED_ADMIN_PASSWORD env var if set, otherwise generate a random secure password.
  // The generated password is printed once to stdout — copy it on first run.
  const rawPassword = process.env.SEED_ADMIN_PASSWORD ?? crypto.randomBytes(16).toString("hex");
  const passwordHash = await bcrypt.hash(rawPassword, 10);
  console.log(`Seed: admin password = ${rawPassword} (save this — shown only once)`);

  const user = await prisma.user.create({
    data: {
      email,
      name: "Admin",
      password: passwordHash,
      role: "SUPER_ADMIN",
      orgId: null,
    },
  });

  console.log(`Seed: created SUPER_ADMIN user ${user.email} (id=${user.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
