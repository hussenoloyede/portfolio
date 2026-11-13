// Settings for drizzle-kit, the tool behind "npm run db:generate" and
// "npm run db:migrate".

import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Reads .env.local the same way Next.js does, so DATABASE_URL is available.
loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle", // where the SQL migration files live
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
