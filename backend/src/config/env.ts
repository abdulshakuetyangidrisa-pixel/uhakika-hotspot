import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  FRONTEND_URL: z.string().url(),
  ROUTER_ENCRYPTION_KEY: z.string().min(32),
  FIRST_ADMIN_EMAIL: z.string().email().optional(),
  FIRST_ADMIN_PASSWORD: z.string().min(8).optional(),
  FIRST_ADMIN_NAME: z.string().min(2).optional(),
  MIKROTIK_ALLOW_PRIVATE_HOST_IN_PRODUCTION: z.string().optional().default("false")
});

export const env = envSchema.parse(process.env);
