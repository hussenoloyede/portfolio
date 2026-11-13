CREATE TABLE "achievements" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"caption" text NOT NULL,
	"detail" text NOT NULL,
	"number" integer,
	"image_url" text,
	"file_url" text,
	"position" integer NOT NULL,
	"visible" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"issuer" text NOT NULL,
	"issued_year" integer NOT NULL,
	"issued_month" integer,
	"credential_url" text,
	"file_url" text,
	"position" integer NOT NULL,
	"visible" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "logo_catalogue" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"keywords" text NOT NULL,
	"svg" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"first_name" text NOT NULL,
	"initials" text NOT NULL,
	"role" text NOT NULL,
	"tagline" text NOT NULL,
	"summary" text NOT NULL,
	"quote" text,
	"looking_for" text,
	"quick_facts" jsonb NOT NULL,
	"id_fields" jsonb NOT NULL,
	"id_facts" jsonb NOT NULL,
	"github_url" text,
	"linkedin_url" text,
	"email" text,
	"phone" text,
	"show_email" boolean DEFAULT false NOT NULL,
	"show_phone" boolean DEFAULT false NOT NULL,
	"resume_url" text,
	"portrait_url" text,
	"hero_webm" text,
	"hero_mp4" text,
	"hero_poster" text
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"kicker" text NOT NULL,
	"description" text NOT NULL,
	"note" text,
	"features" jsonb NOT NULL,
	"tech" jsonb NOT NULL,
	"status" text NOT NULL,
	"code_url" text,
	"live_url" text,
	"screenshots" jsonb NOT NULL,
	"position" integer NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"symbol" text NOT NULL,
	"family" text NOT NULL,
	"logo_url" text,
	"icon" text,
	"position" integer NOT NULL,
	"visible" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "timeline" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"place" text NOT NULL,
	"start_year" integer NOT NULL,
	"start_month" integer,
	"end_year" integer,
	"end_month" integer,
	"is_current" boolean DEFAULT false NOT NULL,
	"tags" jsonb NOT NULL,
	"visible" boolean DEFAULT true NOT NULL
);
