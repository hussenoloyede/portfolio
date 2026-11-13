// About: who I am in three parts.
//   left   - heading, summary and the Résumé / GitHub / LinkedIn buttons
//   middle - the ID card hanging from a lanyard (IdCard.tsx)
//   right  - quick facts
// On phones the three parts stack in that order.

import type { Profile } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IdCard } from "./IdCard";
import styles from "./About.module.css";

export function About({ profile }: { profile: Profile }) {
  const { github, linkedin } = profile.links;

  return (
    <section id="about" className="section">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.text}>
          <SectionHeading index="01" label="About" title="Hi, I'm" mark={`${profile.firstName}.`} />

          <div className="rv">
            {profile.summary.map((paragraph) => (
              <p key={paragraph} className={styles.paragraph}>
                {paragraph}
              </p>
            ))}

            <div className={styles.actions}>
              {/* The Résumé button exists only when there is a file to download. */}
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} download className="btn btn-primary">
                  Résumé <span aria-hidden="true">↓</span>
                </a>
              )}
              {github && (
                <a href={github} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              )}
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <IdCard profile={profile} />

        <div className={`${styles.facts} rv`}>
          <p className="tag mb-3">Quick facts</p>
          <dl>
            {profile.quickFacts.map((fact) => (
              <div key={fact.label} className={styles.fact}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            {profile.lookingFor && (
              <div className={styles.fact}>
                <dt>Looking for</dt>
                <dd>{profile.lookingFor}</dd>
              </div>
            )}
          </dl>

          {profile.quote && <blockquote className={styles.quote}>“{profile.quote}”</blockquote>}
        </div>
      </div>
    </section>
  );
}
