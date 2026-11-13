// Dummy entries for judging the layout while my real content is still short.
// Every one says it is a placeholder, and they only appear when the
// SHOW_PLACEHOLDERS switch is on (see getContent in content.ts).

import type { Project, SiteContent } from "./content";

function placeholderProject(n: number): Project {
  return {
    id: `placeholder-${n}`,
    title: `Placeholder project ${n}`,
    kicker: "Placeholder · not a real project",
    description:
      "Placeholder text. A short summary of the project goes here, two or three lines long, so the layout can be judged before the real project is added.",
    note: null,
    features: [
      "Placeholder feature line one",
      "Placeholder feature line two",
      "Placeholder feature line three",
      "Placeholder feature line four",
    ],
    tech: ["Placeholder", "Tech", "Chips"],
    status: "Placeholder",
    links: { code: null, live: null },
    screenshots: ["/placeholders/project.svg"],
  };
}

export function withPlaceholders(content: SiteContent): SiteContent {
  return {
    ...content,
    profile: {
      ...content.profile,
      // A one-page PDF that says it is a placeholder, so the Résumé button can be seen and clicked.
      resumeUrl: content.profile.resumeUrl ?? "/placeholders/resume.pdf",
      links: {
        ...content.profile.links,
        // example.com is reserved for examples, so this can never be a real inbox.
        email: content.profile.links.email ?? "placeholder@example.com",
        phone: content.profile.links.phone ?? "+60 00-000 0000",
      },
    },
    projects: [
      ...content.projects,
      placeholderProject(3),
      placeholderProject(4),
      placeholderProject(5),
      placeholderProject(6),
    ],
  };
}
