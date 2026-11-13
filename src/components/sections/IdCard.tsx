"use client";

// The ID card that hangs in the About section.
//
// It drops in on a lanyard and swings to rest the first time it scrolls
// into view (CSS animation, started by RevealObserver through data-reveal).
// With a mouse, hovering flips it to the back. On a touch screen a tap
// flips it. The button under the card flips it from the keyboard.
//
// Every line on the card is a real fact from the profile. The barcode and
// the round sticker are decoration only, so screen readers skip them.

import { useState } from "react";
import type { Profile } from "@/lib/content";
import styles from "./IdCard.module.css";

export function IdCard({ profile }: { profile: Profile }) {
  const [flipped, setFlipped] = useState(false);

  // Mouse users flip by hovering (in the CSS). A tap should only flip on
  // screens that cannot hover, or the two would fight each other.
  function flipOnTap() {
    if (!window.matchMedia("(hover: hover)").matches) setFlipped((value) => !value);
  }

  return (
    <div className={styles.hanger} data-reveal>
      <span className={styles.strap} aria-hidden="true" />
      <span className={styles.clip} aria-hidden="true" />

      {/* scene gives the 3D depth; card is the part that turns */}
      <div className={styles.scene}>
        <div className={styles.card} data-flipped={flipped} onClick={flipOnTap}>
          {/* ---------- front ---------- */}
          <div className={`${styles.face} ${styles.front}`} aria-hidden={flipped}>
            <div className={styles.header}>
              <span className={styles.slot} aria-hidden="true" />
              <span className={styles.badge} aria-hidden="true">
                {profile.initials}
              </span>
              <span>
                <span className={styles.headerTitle}>Developer ID</span>
                <span className={styles.headerSub}>Portfolio</span>
              </span>
            </div>

            <div className={styles.photo}>
              {profile.portraitUrl ? (
                // A plain <img>: the portrait will be an uploaded file.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.portraitUrl} alt={`Portrait of ${profile.name}`} />
              ) : (
                <>
                  <svg viewBox="0 0 120 140" aria-hidden="true">
                    <circle cx="60" cy="52" r="26" />
                    <path d="M12 140c0-30 20-48 48-48s48 18 48 48z" />
                  </svg>
                  <span className={styles.photoNote}>Photo placeholder</span>
                </>
              )}
            </div>

            <p className={styles.name}>{profile.name}</p>
            <p className={styles.role}>{profile.role}</p>

            <dl className={styles.fields}>
              {profile.idCard.fields.map((field) => (
                <div key={field.label}>
                  <dt>{field.label}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
            </dl>

            <div className={styles.footer} aria-hidden="true">
              <span className={styles.barcode} />
              <span className={styles.sticker} />
            </div>
          </div>

          {/* ---------- back ---------- */}
          <div className={`${styles.face} ${styles.back}`} aria-hidden={!flipped}>
            <div className={styles.header}>
              <span className={styles.slot} aria-hidden="true" />
              <span className={styles.badge} aria-hidden="true">
                {profile.initials}
              </span>
              <span>
                <span className={styles.headerTitle}>What I am</span>
                <span className={styles.headerSub}>{profile.name}</span>
              </span>
            </div>

            <ul className={styles.facts}>
              {profile.idCard.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>

            <p className={styles.signature} aria-hidden="true">
              {profile.name}
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        className={styles.flip}
        aria-pressed={flipped}
        onClick={() => setFlipped((value) => !value)}
      >
        <span aria-hidden="true">↻</span> {flipped ? "Flip back" : "Hover or tap to flip"}
      </button>
    </div>
  );
}
