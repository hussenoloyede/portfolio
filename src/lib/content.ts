// Content for the public site, in two layers.
//
// 1. "Stored" types (ProfileData, SkillData ...): what the database keeps,
//    one type per table. The admin panel edits these.
// 2. "Site" types (Profile, Skill ...): what the page components receive as
//    props. buildContent() turns layer 1 into layer 2: it formats dates,
//    sorts the timeline and works out which projects use each skill.
//
// Components never hold their own text. They receive typed objects as props,
// the same way an Angular component receives @Input() values.

import { getStoredContent } from "@/db/queries";
import { withPlaceholders } from "./placeholders";
import { SEED } from "./seed-data";

// ---------------------------------------------------------------------------
// Stored types: one per database table
// ---------------------------------------------------------------------------

export type QuickFact = { label: string; value: string };

export type ProfileData = {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  tagline: string;
  summary: string; // the bio; a blank line starts a new paragraph
  quote: string | null;
  lookingFor: string | null;
  quickFacts: QuickFact[];
  idFields: QuickFact[]; // the small row on the front of the ID card
  idFacts: string[]; // the "What I am" list on the back of the ID card
  githubUrl: string | null;
  linkedinUrl: string | null;
  email: string | null;
  phone: string | null;
  showEmail: boolean; // email and phone stay private unless these are on
  showPhone: boolean;
  resumeUrl: string | null;
  portraitUrl: string | null;
  heroWebm: string | null;
  heroMp4: string | null;
  heroPoster: string | null;
};

export type SkillData = {
  name: string;
  symbol: string; // two letters, like an element on the periodic table
  family: string;
  logoUrl: string | null; // a brand logo image
  icon: string | null; // or one of the line icons drawn in TechLogo.tsx
};

export type ProjectStatus = "Live" | "In progress" | "Placeholder";

export type ProjectData = {
  slug: string; // short id used in the page, like "toolfleet"
  title: string;
  kicker: string;
  description: string;
  note: string | null;
  features: string[];
  tech: string[]; // skill names
  status: string;
  codeUrl: string | null;
  liveUrl: string | null;
  screenshots: string[];
};

export type TimelineData = {
  kind: string; // "Education" or "Experience"
  title: string;
  place: string;
  startYear: number;
  startMonth: number | null; // 1 to 12, or null when only the year is known
  endYear: number | null;
  endMonth: number | null;
  isCurrent: boolean; // still going: shown as "present"
  tags: string[];
};

export type CertificationData = {
  title: string;
  issuer: string;
  issuedYear: number;
  issuedMonth: number | null;
  credentialUrl: string | null;
  fileUrl: string | null;
};

export type AchievementData = {
  label: string;
  caption: string;
  detail: string;
  number: number | null; // counts up only when a number exists
  imageUrl: string | null; // a picture of the moment
  fileUrl: string | null; // a certificate or other proof
};

export type ContentData = {
  profile: ProfileData;
  skills: SkillData[];
  projects: ProjectData[];
  timeline: TimelineData[];
  certifications: CertificationData[];
  achievements: AchievementData[];
};

// ---------------------------------------------------------------------------
// Site types: what the components receive
// ---------------------------------------------------------------------------

export type Profile = {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  tagline: string;
  summary: string[]; // paragraphs
  quote: string | null;
  quickFacts: QuickFact[];
  lookingFor: string | null;
  idCard: { fields: QuickFact[]; facts: string[] };
  links: {
    github: string | null;
    linkedin: string | null;
    email: string | null; // null unless I chose to show it
    phone: string | null;
  };
  resumeUrl: string | null; // the Résumé button only appears when this is set
  portraitUrl: string | null;
  heroVideo: { webm: string; mp4: string; poster: string } | null;
};

export type Skill = SkillData & {
  projects: string[]; // titles of the projects that list this skill
};

export type Project = {
  id: string;
  title: string;
  kicker: string;
  description: string;
  note: string | null;
  features: string[];
  tech: string[];
  status: ProjectStatus;
  links: { code: string | null; live: string | null };
  screenshots: string[];
};

export type TimelineEntry = {
  kind: string;
  year: string; // the big number beside the card
  title: string;
  place: string;
  dates: string; // "Oct 2023 – Dec 2023"
  tags: string[];
};

export type Certification = {
  title: string;
  issuer: string;
  date: string; // "Dec 2023"
  credentialUrl: string | null;
  fileUrl: string | null;
};

export type Achievement = AchievementData;

export type SiteContent = {
  profile: Profile;
  skills: Skill[];
  projects: Project[];
  timeline: TimelineEntry[];
  certifications: Certification[];
  achievements: Achievement[];
};

// ---------------------------------------------------------------------------
// Stored -> site
// ---------------------------------------------------------------------------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// formatMonth(2023, 10) -> "Oct 2023".  formatMonth(2024, null) -> "2024".
export function formatMonth(year: number, month: number | null): string {
  return month ? `${MONTHS[month - 1]} ${year}` : String(year);
}

function formatDates(entry: TimelineData): string {
  const start = formatMonth(entry.startYear, entry.startMonth);
  if (entry.isCurrent) return `${start} – present`;
  if (entry.endYear) return `${start} – ${formatMonth(entry.endYear, entry.endMonth)}`;
  return start;
}

function toStatus(status: string): ProjectStatus {
  return status === "Live" || status === "Placeholder" ? status : "In progress";
}

export function buildContent(data: ContentData): SiteContent {
  const p = data.profile;

  // Oldest first, by start year then start month. A new entry from 2023
  // therefore lands beside the other 2023 entries, wherever it was added.
  const timeline = [...data.timeline].sort(
    (a, b) => a.startYear - b.startYear || (a.startMonth ?? 0) - (b.startMonth ?? 0),
  );

  return {
    profile: {
      name: p.name,
      firstName: p.firstName,
      initials: p.initials,
      role: p.role,
      tagline: p.tagline,
      summary: p.summary
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      quote: p.quote,
      quickFacts: p.quickFacts,
      lookingFor: p.lookingFor,
      idCard: { fields: p.idFields, facts: p.idFacts },
      links: {
        github: p.githubUrl,
        linkedin: p.linkedinUrl,
        email: p.showEmail ? p.email : null,
        phone: p.showPhone ? p.phone : null,
      },
      resumeUrl: p.resumeUrl,
      portraitUrl: p.portraitUrl,
      heroVideo:
        p.heroWebm && p.heroMp4 && p.heroPoster ? { webm: p.heroWebm, mp4: p.heroMp4, poster: p.heroPoster } : null,
    },

    skills: data.skills.map((skill) => ({
      name: skill.name,
      symbol: skill.symbol,
      family: skill.family,
      logoUrl: skill.logoUrl,
      icon: skill.icon,
      projects: data.projects.filter((project) => project.tech.includes(skill.name)).map((project) => project.title),
    })),

    projects: data.projects.map((project) => ({
      id: project.slug,
      title: project.title,
      kicker: project.kicker,
      description: project.description,
      note: project.note,
      features: project.features,
      tech: project.tech,
      status: toStatus(project.status),
      links: { code: project.codeUrl, live: project.liveUrl },
      screenshots: project.screenshots,
    })),

    timeline: timeline.map((entry) => ({
      kind: entry.kind,
      year: String(entry.startYear),
      title: entry.title,
      place: entry.place,
      dates: formatDates(entry),
      tags: entry.tags,
    })),

    certifications: data.certifications.map((certification) => ({
      title: certification.title,
      issuer: certification.issuer,
      date: formatMonth(certification.issuedYear, certification.issuedMonth),
      credentialUrl: certification.credentialUrl,
      fileUrl: certification.fileUrl,
    })),

    achievements: data.achievements.map((achievement) => ({
      label: achievement.label,
      caption: achievement.caption,
      detail: achievement.detail,
      number: achievement.number,
      imageUrl: achievement.imageUrl,
      fileUrl: achievement.fileUrl,
    })),
  };
}

// ---------------------------------------------------------------------------
// What the home page calls
// ---------------------------------------------------------------------------

export async function getContent(): Promise<SiteContent> {
  // With a database: read what the admin panel saved.
  // Without one (DATABASE_URL not set): fall back to the starting content in
  // seed-data.ts, so the site still runs on a PC that has no database yet.
  const stored = process.env.DATABASE_URL ? await getStoredContent() : SEED;
  const content = buildContent(stored);

  // SHOW_PLACEHOLDERS is set only by dev-with-placeholders.bat on my PC. It is
  // never set on Vercel, so the labelled dummy entries can't reach the live site.
  return process.env.SHOW_PLACEHOLDERS === "1" ? withPlaceholders(content) : content;
}
