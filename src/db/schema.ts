// The database tables, written with Drizzle ORM.
//
// Drizzle is to this project what EF Core is to ToolFleet: the tables are
// described once in code and queries are typed. Unlike EF Core, Drizzle's
// migrations are plain SQL files (in the drizzle/ folder), so the schema
// can be read and reviewed, like the Flyway files in Teduh Claims.
//
// After changing this file run:  npm run db:generate   (writes a new SQL file)
//                                npm run db:migrate    (applies it)

import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import type { QuickFact } from "@/lib/content";

// One row only (id = 1): everything about me.
export const profile = pgTable("profile", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  firstName: text("first_name").notNull(),
  initials: text("initials").notNull(),
  role: text("role").notNull(),
  tagline: text("tagline").notNull(),
  summary: text("summary").notNull(),
  quote: text("quote"),
  lookingFor: text("looking_for"),
  // jsonb holds a small list as JSON. $type tells TypeScript what is inside.
  quickFacts: jsonb("quick_facts").$type<QuickFact[]>().notNull(),
  idFields: jsonb("id_fields").$type<QuickFact[]>().notNull(),
  idFacts: jsonb("id_facts").$type<string[]>().notNull(),
  githubUrl: text("github_url"),
  linkedinUrl: text("linkedin_url"),
  email: text("email"),
  phone: text("phone"),
  showEmail: boolean("show_email").notNull().default(false),
  showPhone: boolean("show_phone").notNull().default(false),
  resumeUrl: text("resume_url"),
  portraitUrl: text("portrait_url"),
  heroWebm: text("hero_webm"),
  heroMp4: text("hero_mp4"),
  heroPoster: text("hero_poster"),
});

// "position" is the order on the page (smallest first). "visible" hides an
// entry from the public site without deleting it.

export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  symbol: text("symbol").notNull(),
  family: text("family").notNull(),
  logoUrl: text("logo_url"),
  icon: text("icon"),
  position: integer("position").notNull(),
  visible: boolean("visible").notNull().default(true),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  kicker: text("kicker").notNull(),
  description: text("description").notNull(),
  note: text("note"),
  features: jsonb("features").$type<string[]>().notNull(),
  tech: jsonb("tech").$type<string[]>().notNull(),
  status: text("status").notNull(),
  codeUrl: text("code_url"),
  liveUrl: text("live_url"),
  screenshots: jsonb("screenshots").$type<string[]>().notNull(),
  position: integer("position").notNull(),
  visible: boolean("visible").notNull().default(true),
});

// No "position" here: the timeline sorts itself by start date.
export const timeline = pgTable("timeline", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  place: text("place").notNull(),
  startYear: integer("start_year").notNull(),
  startMonth: integer("start_month"),
  endYear: integer("end_year"),
  endMonth: integer("end_month"),
  isCurrent: boolean("is_current").notNull().default(false),
  tags: jsonb("tags").$type<string[]>().notNull(),
  visible: boolean("visible").notNull().default(true),
});

export const certifications = pgTable("certifications", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  issuedYear: integer("issued_year").notNull(),
  issuedMonth: integer("issued_month"),
  credentialUrl: text("credential_url"),
  fileUrl: text("file_url"),
  position: integer("position").notNull(),
  visible: boolean("visible").notNull().default(true),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  caption: text("caption").notNull(),
  detail: text("detail").notNull(),
  number: integer("number"),
  imageUrl: text("image_url"),
  fileUrl: text("file_url"),
  position: integer("position").notNull(),
  visible: boolean("visible").notNull().default(true),
});

// What visitors send through the contact form. Private: only the admin panel
// reads this table, and it is not part of the cached public content.
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  // withTimezone stores one exact moment; the admin page shows it in Malaysian time.
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  readAt: timestamp("read_at", { withTimezone: true }), // empty until I mark it as read
});

// A searchable library of brand logos (about 3,800), filled once by the seed
// script from two open icon packs. The admin's "find a logo" box searches it.
export const logoCatalogue = pgTable("logo_catalogue", {
  id: text("id").primaryKey(), // "devicon:docker" or "simple:vercel"
  name: text("name").notNull(),
  keywords: text("keywords").notNull(), // lower-case words the search looks through
  svg: text("svg").notNull(),
});
