// The home page. A server component: it loads the content on the server and
// passes each section its part as props, so the browser receives ready HTML.
// Components that need the browser (state, hover, scroll) start with "use client".

import { getContent } from "@/lib/content";
import { Navigation, type NavItem } from "@/components/Navigation";
import { SmoothScroll } from "@/components/SmoothScroll";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";
import { Certifications } from "@/components/sections/Certifications";
import { Experience } from "@/components/sections/Experience";
import { Achievements } from "@/components/sections/Achievements";
import { Contact } from "@/components/sections/Contact";

// Every section is always on the page and always in the navigation,
// even when it has no entries yet. The id matches the section's id="...".
const NAV: NavItem[] = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "certifications", label: "Certifications" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

export default async function Home() {
  const content = await getContent();
  const { profile } = content;

  // Skill name -> logo image, so Work's tech chips can reuse the Skills logos.
  const logos = Object.fromEntries(content.skills.map((skill) => [skill.name, skill.logoUrl]));

  return (
    <>
      <SmoothScroll />
      <RevealObserver />
      <Navigation name={profile.name} initials={profile.initials} items={NAV} />

      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Skills skills={content.skills} />
        <Work projects={content.projects} logos={logos} />
        <Certifications certifications={content.certifications} />
        <Experience timeline={content.timeline} lookingFor={profile.lookingFor} />
        <Achievements achievements={content.achievements} />
        <Contact profile={profile} />
      </main>
    </>
  );
}
