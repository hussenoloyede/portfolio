// Starting content, taken only from my own sources:
//   - my GitHub profile README (github.com/hussenoloyede)
//   - my LinkedIn profile
//   - the ToolFleet and Teduh Claims project guides
// Nothing here is invented. If a fact isn't in a source, it is left out.
//
// "npm run db:seed" copies this into an empty database. After that the
// admin panel is where content changes, and this file is only the starting
// point. The site also falls back to it when no database is configured.

import type { ContentData } from "./content";

export const SEED: ContentData = {
  profile: {
    name: "Hussein Oloyede",
    firstName: "Hussein",
    initials: "HO",
    role: "Computer Science Student",
    // My own line, from the top of my GitHub README.
    tagline: "I design the screen, then build everything behind it.",
    // From the "About me" part of my GitHub README. A blank line starts a new paragraph.
    summary: [
      "I design the interface in Figma, then write the API, the database layer, the tests and the pipeline that ships it. Most of my time goes into one question. Does every part of the screen do what it says?",
      "I explain my code in plain English and keep the business rules in classes with no framework code, so they can be tested without a database.",
    ].join("\n\n"),
    quote: null, // an optional line shown under the quick facts; none for now
    lookingFor: "A software engineering internship",
    quickFacts: [
      { label: "Based in", value: "Alor Setar, Malaysia" },
      { label: "Studying", value: "Bachelor's degree, Computer Science" },
      { label: "University", value: "Albukhary International University" },
      { label: "Years", value: "2024 – 2027" },
      { label: "Also", value: "Design Lead, AIU STEAM Club" },
    ],
    // No invented ID number: the "ID No." is my GitHub handle.
    idFields: [
      { label: "ID No.", value: "hussenoloyede" },
      { label: "Course", value: "Computer Science" },
      { label: "Class of", value: "2027" },
    ],
    idFacts: [
      "Computer Science student at Albukhary International University",
      "Design Lead, AIU STEAM Club",
      "Built ToolFleet: 76 tests, live on Azure",
      "Building Teduh Claims: 121 tests so far",
      "Designs it in Figma first, then builds it",
    ],
    githubUrl: "https://github.com/hussenoloyede",
    linkedinUrl: "https://www.linkedin.com/in/hussein-oloyede-281b74388/",
    email: null,
    phone: null,
    showEmail: false,
    showPhone: false,
    resumeUrl: null,
    // My photo for the ID card and the intro clip for the hero. These files
    // are written by scripts/build-hero-assets.py.
    portraitUrl: "/hero/portrait-photo.webp",
    heroWebm: "/hero/hero.webm",
    heroMp4: "/hero/hero.mp4",
    heroPoster: "/hero/hero-poster.jpg",
  },

  // Only tools I have used in a project that is in a repo.
  // The order here is the order of the tiles. A family's first appearance sets its shade.
  // A skill has either a brand logo (logoUrl) or one of the line icons in TechLogo.tsx (icon).
  skills: [
    { name: "C#", symbol: "C#", family: "Languages", logoUrl: "/logos/csharp.svg", icon: null },
    { name: "Java", symbol: "Jv", family: "Languages", logoUrl: "/logos/java.svg", icon: null },
    { name: "TypeScript", symbol: "Ts", family: "Languages", logoUrl: "/logos/typescript.svg", icon: null },
    { name: "SQL", symbol: "Sq", family: "Languages", logoUrl: null, icon: "sql" },
    { name: "HTML", symbol: "Ht", family: "Languages", logoUrl: "/logos/html5.svg", icon: null },
    { name: "CSS", symbol: "Cs", family: "Languages", logoUrl: "/logos/css3.svg", icon: null },

    { name: "Angular", symbol: "Ng", family: "Frameworks", logoUrl: "/logos/angular.svg", icon: null },
    { name: "ASP.NET Core", symbol: "As", family: "Frameworks", logoUrl: "/logos/dotnetcore.svg", icon: null },
    { name: "EF Core", symbol: "Ef", family: "Frameworks", logoUrl: null, icon: "orm" },
    { name: "Spring Boot", symbol: "Sb", family: "Frameworks", logoUrl: "/logos/springboot.svg", icon: null },
    { name: "Spring Security", symbol: "Ss", family: "Frameworks", logoUrl: "/logos/springsecurity.svg", icon: null },
    { name: "Spring Modulith", symbol: "Sm", family: "Frameworks", logoUrl: null, icon: "modules" },

    { name: "PostgreSQL", symbol: "Pg", family: "Databases", logoUrl: "/logos/postgresql.svg", icon: null },
    { name: "Azure SQL", symbol: "Aq", family: "Databases", logoUrl: "/logos/azuresqldatabase.svg", icon: null },
    { name: "SQLite", symbol: "Sl", family: "Databases", logoUrl: "/logos/sqlite.svg", icon: null },
    { name: "Flyway", symbol: "Fw", family: "Databases", logoUrl: "/logos/flyway.svg", icon: null },

    { name: "Azure App Service", symbol: "Ap", family: "Cloud", logoUrl: "/logos/azure.svg", icon: null },
    { name: "Azure Container Apps", symbol: "Ca", family: "Cloud", logoUrl: "/logos/azure.svg", icon: null },
    { name: "Azure Blob Storage", symbol: "Bs", family: "Cloud", logoUrl: "/logos/azure.svg", icon: null },
    { name: "Managed identity", symbol: "Mi", family: "Cloud", logoUrl: null, icon: "identity" },
    { name: "Azure DevOps", symbol: "Ad", family: "Cloud", logoUrl: "/logos/azuredevops.svg", icon: null },
    { name: "Docker", symbol: "Dk", family: "Cloud", logoUrl: "/logos/docker.svg", icon: null },

    { name: "xUnit", symbol: "Xu", family: "Testing", logoUrl: null, icon: "test" },
    { name: "JUnit", symbol: "Ju", family: "Testing", logoUrl: "/logos/junit.svg", icon: null },
    { name: "Vitest", symbol: "Vt", family: "Testing", logoUrl: "/logos/vitest.svg", icon: null },
    { name: "Testcontainers", symbol: "Tc", family: "Testing", logoUrl: null, icon: "containers" },

    { name: "Figma", symbol: "Fg", family: "Design and tools", logoUrl: "/logos/figma.svg", icon: null },
    { name: "Wireframing", symbol: "Wf", family: "Design and tools", logoUrl: null, icon: "wireframe" },
    { name: "Git", symbol: "Gt", family: "Design and tools", logoUrl: "/logos/git.svg", icon: null },
  ],

  projects: [
    {
      slug: "toolfleet",
      title: "ToolFleet",
      kicker: "Firmware rollouts · Web app",
      description:
        "A web app for tracking downhole drilling tools across field bases and rolling out firmware in stages, so a bad build is caught on a few tools before it reaches the whole fleet.",
      note: "The demo runs on a free tier, so the first load can take 20 to 30 seconds.",
      // Short lines: the Work panel shows them in two narrow columns.
      features: [
        "Canary rollout that halts itself when failures pass a threshold",
        "Manual approval before the rest of the fleet",
        "Firmware files with a SHA-256 fingerprint and 15-minute links",
        "Audit log in the same transaction as each change",
        "76 tests, about 92% line coverage",
        "Azure deploy on every push to main",
      ],
      // Names from the skills list above, so each chip can show that skill's logo.
      tech: [
        "C#",
        "ASP.NET Core",
        "EF Core",
        "Angular",
        "TypeScript",
        "Azure SQL",
        "SQLite",
        "Azure App Service",
        "Azure Blob Storage",
        "Managed identity",
        "Azure DevOps",
        "xUnit",
        "Vitest",
        "HTML",
        "CSS",
        "SQL",
        "Figma",
        "Git",
      ],
      status: "Live",
      codeUrl: "https://github.com/hussenoloyede/tool-fleet",
      liveUrl: "https://toolfleet-hussein-euf6h0g7bxbrhabk.eastasia-01.azurewebsites.net",
      screenshots: [],
    },
    {
      slug: "teduh-claims",
      title: "Teduh Claims",
      kicker: "Insurance claims · Web app",
      description:
        "A claims portal for Teduh, a fictional travel insurer. Customers submit claims with documents, agents review and decide them, and both sides are notified at each step.",
      note: "Teduh is a made-up company. The API is live; the React frontend is in progress.",
      features: [
        "One Spring Boot app, module boundaries checked by a test",
        "Sign-in with sessions, roles and CSRF protection",
        "Uploads checked by their first bytes",
        "Notifications through a transactional outbox",
        "121 tests on real PostgreSQL in Testcontainers",
        "Pipeline deploy to Azure Container Apps",
      ],
      tech: [
        "Java",
        "Spring Boot",
        "Spring Security",
        "Spring Modulith",
        "PostgreSQL",
        "Flyway",
        "Docker",
        "Azure Container Apps",
        "Azure Blob Storage",
        "Managed identity",
        "Azure DevOps",
        "JUnit",
        "Testcontainers",
        "SQL",
        "Figma",
        "Wireframing",
        "Git",
      ],
      status: "In progress",
      codeUrl: "https://github.com/hussenoloyede/teduh-claims",
      liveUrl: null,
      screenshots: [],
    },
  ],

  // From LinkedIn. The page sorts these by start date, oldest first.
  timeline: [
    {
      kind: "Education",
      title: "Industrial and Product Design",
      place: "GOMYCODE",
      startYear: 2023,
      startMonth: 10,
      endYear: 2023,
      endMonth: 12,
      isCurrent: false,
      tags: ["Wireframing", "Prototyping"],
    },
    {
      kind: "Education",
      title: "Bachelor's degree, Computer Science",
      place: "Albukhary International University",
      startYear: 2024,
      startMonth: null,
      endYear: 2027,
      endMonth: null,
      isCurrent: false,
      tags: [],
    },
    {
      kind: "Experience",
      title: "Design Lead",
      place: "AIU STEAM Club",
      startYear: 2025,
      startMonth: 11,
      endYear: null,
      endMonth: null,
      isCurrent: true,
      tags: ["Part-time"],
    },
  ],

  certifications: [],
  achievements: [],
};
