// Fills the database. Run with:  npm run db:seed
//
//   npm run db:seed              first run: adds the starting content and the logo library
//   npm run db:seed -- --reset   wipes my content and starts again from seed-data.ts
//   npm run db:seed -- --logos   rebuilds only the logo library
//
// It never touches content that is already there unless --reset is given,
// so running it twice by accident changes nothing.

import { readFileSync } from "node:fs";
import { loadEnvConfig } from "@next/env";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as simpleIcons from "simple-icons";
import * as schema from "../src/db/schema";
import { SEED } from "../src/lib/seed-data";

loadEnvConfig(process.cwd()); // reads DATABASE_URL from .env.local, like Next.js does

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

type LogoRow = typeof schema.logoCatalogue.$inferInsert;

// ---- the logo library --------------------------------------------------

type DeviconEntry = { name: string; altnames: string[]; versions: { svg: string[] } };
type SimpleIcon = { title: string; slug: string; hex: string; path: string };

function isSimpleIcon(value: unknown): value is SimpleIcon {
  return typeof value === "object" && value !== null && "slug" in value && "path" in value;
}

// A hex colour so light it would vanish on a white card.
function isTooLight(hex: string): boolean {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 235;
}

function buildLogoLibrary(): LogoRow[] {
  const simple = Object.values(simpleIcons).filter(isSimpleIcon);
  const titleBySlug = new Map(simple.map((icon) => [icon.slug, icon.title]));
  const rows = new Map<string, LogoRow>();

  // 1. Devicon: full-colour logos for developer tools.
  const devicon: DeviconEntry[] = JSON.parse(readFileSync("node_modules/devicon/devicon.json", "utf8"));
  for (const entry of devicon) {
    const versions = entry.versions.svg;
    const version = versions.includes("original") ? "original" : versions.includes("plain") ? "plain" : versions[0];
    if (!version) continue;
    const svg = readFileSync(`node_modules/devicon/icons/${entry.name}/${entry.name}-${version}.svg`, "utf8");
    rows.set(entry.name, {
      id: `devicon:${entry.name}`,
      name: titleBySlug.get(entry.name) ?? entry.name,
      keywords: [entry.name, ...entry.altnames, titleBySlug.get(entry.name) ?? ""].join(" ").toLowerCase(),
      svg,
    });
  }

  // 2. Simple Icons: single-colour logos for many more brands. Skipped when
  //    Devicon already has the same tool.
  for (const icon of simple) {
    if (rows.has(icon.slug)) continue;
    const fill = isTooLight(icon.hex) ? "0d0d0d" : icon.hex;
    rows.set(icon.slug, {
      id: `simple:${icon.slug}`,
      name: icon.title,
      keywords: `${icon.slug} ${icon.title}`.toLowerCase(),
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${fill}"><path d="${icon.path}"/></svg>`,
    });
  }

  return [...rows.values()];
}

async function seedLogos() {
  const library = buildLogoLibrary();
  await db.delete(schema.logoCatalogue);
  for (let i = 0; i < library.length; i += 200) {
    await db.insert(schema.logoCatalogue).values(library.slice(i, i + 200));
  }
  console.log(`logo library: ${library.length} logos`);
}

// ---- my content --------------------------------------------------------

async function seedContent() {
  await db.insert(schema.profile).values({ id: 1, ...SEED.profile });
  // "position" is the order on the page: the order they are written in seed-data.ts.
  await db.insert(schema.skills).values(SEED.skills.map((skill, position) => ({ ...skill, position })));
  await db.insert(schema.projects).values(SEED.projects.map((project, position) => ({ ...project, position })));
  if (SEED.timeline.length > 0) await db.insert(schema.timeline).values(SEED.timeline);
  if (SEED.certifications.length > 0) {
    await db.insert(schema.certifications).values(SEED.certifications.map((row, position) => ({ ...row, position })));
  }
  if (SEED.achievements.length > 0) {
    await db.insert(schema.achievements).values(SEED.achievements.map((row, position) => ({ ...row, position })));
  }
  console.log(
    `content: profile, ${SEED.skills.length} skills, ${SEED.projects.length} projects, ${SEED.timeline.length} timeline entries`,
  );
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. Add it to .env.local first.");
  const flags = process.argv.slice(2);

  if (flags.includes("--logos")) {
    await seedLogos();
    return;
  }

  if (flags.includes("--reset")) {
    await db.execute(
      sql`TRUNCATE profile, skills, projects, timeline, certifications, achievements RESTART IDENTITY`,
    );
    console.log("content tables emptied");
  }

  const existing = await db.select({ id: schema.profile.id }).from(schema.profile);
  if (existing.length > 0) {
    console.log("content: already there, left alone (use --reset to start again)");
  } else {
    await seedContent();
  }

  const logos = await db.select({ id: schema.logoCatalogue.id }).from(schema.logoCatalogue).limit(1);
  if (logos.length > 0) {
    console.log("logo library: already there, left alone (use --logos to rebuild)");
  } else {
    await seedLogos();
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
