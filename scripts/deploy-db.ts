// Brings the live database up to date. Vercel runs this before every build
// (see buildCommand in vercel.json):
//
//   1. applies any migration files in drizzle/ that the database hasn't had
//   2. runs the seed script, which only fills tables that are still empty
//
// So the live database is set up by the first deploy, and a later schema
// change reaches it with a normal git push. The database address stays in
// Vercel's settings and never has to be copied to my PC.
//
// It only acts on production builds. A preview build (another branch) skips
// it, so an unfinished migration can never touch the live database.

import { execFileSync } from "node:child_process";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function main() {
  if (process.env.VERCEL_ENV !== "production") {
    console.log(`deploy-db: skipped, this is not a production build (VERCEL_ENV=${process.env.VERCEL_ENV ?? "unset"})`);
    return;
  }

  // Neon gives two addresses. The "unpooled" one is a direct connection,
  // which is what schema changes should use.
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) {
    console.log("deploy-db: skipped, no database is connected yet. The site shows the content from seed-data.ts.");
    return;
  }

  const pool = new Pool({ connectionString: url });
  try {
    // Records each applied file in a table called drizzle.__drizzle_migrations,
    // the same one "npm run db:migrate" uses on my PC.
    await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
    console.log("deploy-db: migrations are up to date");
  } finally {
    await pool.end();
  }

  // The seed script leaves existing content alone, so this is safe on every build.
  execFileSync("npm", ["run", "db:seed"], { stdio: "inherit" });
}

main().catch((error) => {
  console.error(error);
  process.exit(1); // stops the build, so a half-updated database never goes live with old code
});
