// The first screen: my first name as a giant faint word, the talking figure
// in the centre, my role bottom-left and the buttons on the right.
//
// This file is a server component. The part that needs the browser (playing
// the video and its sound) lives in HeroVideo.tsx. If there is no video yet,
// a labelled placeholder figure stands in.

import type { Profile } from "@/lib/content";
import { HeroVideo } from "./HeroVideo";
import styles from "./Hero.module.css";

export function Hero({ profile }: { profile: Profile }) {
  return (
    <section id="top" className={styles.hero} aria-label="Introduction">
      <span className={styles.ghost} data-behind-video={profile.heroVideo !== null} aria-hidden="true">
        {profile.firstName}
      </span>

      {profile.heroVideo ? (
        <HeroVideo {...profile.heroVideo} label={`${profile.name} introduces himself`} />
      ) : (
        <div className={styles.figure}>
          <PortraitPlaceholder />
        </div>
      )}

      <div className={styles.copy}>
        <p className="tag">{profile.name}</p>
        <h1 className={styles.role}>
          {profile.role}
          <span className={styles.dot}>.</span>
        </h1>
        <p className={styles.tagline}>{profile.tagline}</p>
      </div>

      <div className={styles.actions}>
        <a href="#work" className="btn btn-primary">
          Explore work <span aria-hidden="true">→</span>
        </a>
        <a href="#contact" className="btn btn-secondary">
          Let&apos;s talk
        </a>
        {profile.resumeUrl && (
          <a href={profile.resumeUrl} download className="btn btn-secondary">
            Résumé <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </section>
  );
}

// A plain standing figure drawn with four shapes, shown only while there is
// no video. It says what it is.
function PortraitPlaceholder() {
  return (
    <div className={styles.placeholder}>
      <svg viewBox="0 0 768 960" aria-hidden="true">
        <ellipse cx="384" cy="928" rx="170" ry="12" className={styles.shadow} />
        <circle cx="384" cy="176" r="66" />
        <rect x="292" y="262" width="184" height="300" rx="60" />
        <rect x="304" y="510" width="78" height="412" rx="36" />
        <rect x="386" y="510" width="78" height="412" rx="36" />
      </svg>
      <p className={styles.placeholderNote}>Placeholder. My intro video goes here.</p>
    </div>
  );
}
