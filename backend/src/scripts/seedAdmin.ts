import bcrypt from "bcrypt";
import { env } from "../config/env";
import { prisma } from "../config/prisma";

const run = async () => {
  if (!env.FIRST_ADMIN_EMAIL || !env.FIRST_ADMIN_PASSWORD || !env.FIRST_ADMIN_NAME) {
    throw new Error("Set FIRST_ADMIN_EMAIL, FIRST_ADMIN_PASSWORD, FIRST_ADMIN_NAME to run seed.");
  }
  const existing = await prisma.admin.findUnique({ where: { email: env.FIRST_ADMIN_EMAIL } });
  if (existing) {
    // eslint-disable-next-line no-console
    console.log("Admin already exists.");
    return;
  }
  await prisma.admin.create({
    data: {
      email: env.FIRST_ADMIN_EMAIL,
      name: env.FIRST_ADMIN_NAME,
      hashedPassword: await bcrypt.hash(env.FIRST_ADMIN_PASSWORD, 12)
    }
  });
  // eslint-disable-next-line no-console
  console.log("Seeded first admin.");
};

run()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
