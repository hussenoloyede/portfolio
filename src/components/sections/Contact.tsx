// Plain first version of Contact and the footer. Only links that exist are
// shown. Email and phone stay hidden until I decide to show them.

import type { Profile } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Contact({ profile }: { profile: Profile }) {
  const { github, linkedin, email, phone } = profile.links;

  return (
    <>
      <section id="contact" className="section">
        <div className="wrap">
          <SectionHeading index="07" label="Contact" title="Let's build something together." />

          <div className="rv flex flex-wrap gap-3">
            {email && (
              <a href={`mailto:${email}`} className="btn btn-primary">
                {email}
              </a>
            )}
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="btn btn-secondary">
                {phone}
              </a>
            )}
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noreferrer" className="btn btn-primary">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
            )}
            {github && (
              <a href={github} target="_blank" rel="noreferrer" className="btn btn-secondary">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-mute">
          <p>{profile.name}</p>
          <p>Built with Next.js</p>
          <a href="#top" className="underline underline-offset-4 hover:text-ink">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </>
  );
}
