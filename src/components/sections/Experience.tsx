"use client";

// Education and experience as one path, oldest first.
//
// A line runs down the middle and draws itself as the page scrolls.
// Each stop has a dot on the line, a big year on one side and a card on the
// other, and the sides swap from stop to stop. A stop fades in when it
// scrolls into view. The path ends with a dashed "Next" card.
//
// Client component because the line follows the scroll position
// (useScrollProgress). The stops themselves are revealed by the page-wide
// RevealObserver through data-reveal, so there is no state here.

import { useRef } from "react";
import type { TimelineEntry } from "@/lib/content";
import { useScrollProgress } from "@/lib/hooks";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import styles from "./Experience.module.css";

type Props = {
  timeline: TimelineEntry[];
  lookingFor: string | null; // shown on the closing "Next" card
};

export function Experience({ timeline, lookingFor }: Props) {
  const pathRef = useRef<HTMLOListElement>(null);
  useScrollProgress(pathRef);

  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionHeading index="05" label="Path" title="Education & experience." />

        {timeline.length === 0 ? (
          <EmptyState>Education and experience will be listed here as I add them.</EmptyState>
        ) : (
          <ol ref={pathRef} className={styles.path}>
            {timeline.map((entry) => (
              <li key={`${entry.year}-${entry.title}`} className={styles.stop} data-reveal>
                <span className={styles.dot} aria-hidden="true" />
                <p className={styles.year}>{entry.year}</p>

                <div className={`${styles.card} card`}>
                  <div className={styles.cardTop}>
                    <span className={styles.kind}>{entry.kind}</span>
                    <span className={styles.dates}>{entry.dates}</span>
                  </div>
                  <h3 className={styles.title}>{entry.title}</h3>
                  <p className={styles.place}>{entry.place}</p>
                  {entry.tags.length > 0 && (
                    <ul className={styles.tags}>
                      {entry.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}

            {lookingFor && (
              <li className={styles.stop} data-reveal>
                <span className={styles.dot} aria-hidden="true" />
                <p className={`${styles.year} ${styles.next}`}>Next</p>

                <div className={`${styles.card} ${styles.nextCard}`}>
                  <div className={styles.cardTop}>
                    <span className={styles.kind}>Looking for</span>
                  </div>
                  <h3 className={styles.title}>{lookingFor}</h3>
                  <a href="#contact" className="btn btn-primary">
                    Let&apos;s talk <span aria-hidden="true">→</span>
                  </a>
                </div>
              </li>
            )}
          </ol>
        )}
      </div>
    </section>
  );
}
