// Contact and the footer: my links on the left, the message form on the right.
// Only links that exist are shown. Email and phone stay hidden until I decide
// to show them.

import type { Profile } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactForm } from "./ContactForm";

export function Contact({ profile }: { profile: Profile }) {
  const { github, linkedin, email, phone } = profile.links;

  // Messages are saved in the database, so without one there is no form.
  const canReceiveMessages = Boolean(process.env.DATABASE_URL);

  return (
    <>
      <section id="contact" className="section">
        <div className="wrap">
          <SectionHeading index="07" label="Contact" title="Let's build something together." />

          <div className="grid items-start gap-10 md:grid-cols-[2fr_3fr] md:gap-16">
            <div className="rv">
              <p className="max-w-[34ch] text-lg text-mute">
                {canReceiveMessages ? "Send me a message here, or find me on the links below." : "Find me on the links below."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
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
                  <a href={linkedin} target="_blank" rel="noreferrer" className="btn btn-secondary">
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

            {canReceiveMessages && <ContactForm />}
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
