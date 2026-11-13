"use client";

// Skills as a periodic table.
//
// Every skill is a tile with a number, a two-letter symbol and its name.
// Tiles are shaded by family, from solid ink down to an outline.
// Picking a family chip dims the other tiles. Hovering or focusing a tile
// shows its logo in the panel on the right.
//
// This is a client component because it remembers two things:
//   family   - which family chip is switched on (or none)
//   selected - which tile the pointer or keyboard is on (or none)
// Each is a useState value. In Angular each would be a signal.

import { useState } from "react";
import type { CSSProperties } from "react";
import type { Skill } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { TechLogo } from "@/components/ui/TechLogo";
import styles from "./Skills.module.css";

const COLUMNS = 8; // desktop column count; keep in step with the CSS file

export function Skills({ skills }: { skills: Skill[] }) {
  const [family, setFamily] = useState<string | null>(null);
  const [selected, setSelected] = useState<Skill | null>(null);

  // The families in the order they first appear, without repeats.
  // A family's position in this list picks its shade (0 = darkest).
  const families = [...new Set(skills.map((skill) => skill.family))];

  return (
    <section id="skills" className="section">
      <div className="wrap">
        <SectionHeading index="02" label="Skills" title="Stack." />

        {skills.length === 0 ? (
          <EmptyState>Skills will be listed here as I add them.</EmptyState>
        ) : (
          <>
            <p className={`${styles.intro} rv`}>
              {skills.length} elements in {families.length} families. Hover a tile to see its logo, or pick a
              family to light it up.
            </p>

            <div className={`${styles.chips} rv`} role="group" aria-label="Filter by family">
              {families.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  className={styles.chip}
                  aria-pressed={family === name}
                  // Clicking the active chip again switches the filter off.
                  onClick={() => setFamily(family === name ? null : name)}
                >
                  <span className={styles.swatch} data-shade={index} aria-hidden="true" />
                  {name}
                </button>
              ))}
            </div>

            <div className={styles.layout}>
              {/* data-reveal: RevealObserver adds "is-in" when the grid scrolls
                  into view, which starts the diagonal wave in the CSS. */}
              <ul className={styles.grid} data-reveal onMouseLeave={() => setSelected(null)}>
                {skills.map((skill, index) => {
                  const row = Math.floor(index / COLUMNS);
                  const column = index % COLUMNS;

                  return (
                    // --d is the tile's distance from the top-left corner.
                    // The CSS waits d x 40ms, so the tiles arrive as a diagonal wave.
                    <li key={skill.name} style={{ "--d": row + column } as CSSProperties}>
                      <button
                        type="button"
                        className={styles.tile}
                        data-shade={families.indexOf(skill.family)}
                        data-dim={family !== null && skill.family !== family}
                        data-active={selected?.name === skill.name}
                        aria-label={`${skill.name}, ${skill.family}`}
                        onMouseEnter={() => setSelected(skill)}
                        onFocus={() => setSelected(skill)}
                        onBlur={() => setSelected(null)}
                      >
                        <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                        <span className={styles.symbol}>{skill.symbol}</span>
                        <span className={styles.name}>{skill.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <aside className={styles.inspector} aria-label="Selected skill">
                {selected ? (
                  // key: when the selected skill changes, React throws this block
                  // away and builds a new one, which restarts the pop animation.
                  <div key={selected.name} className={styles.detail}>
                    <div className={styles.logo}>
                      <TechLogo logoUrl={selected.logoUrl} icon={selected.icon} symbol={selected.symbol} size={150} />
                    </div>
                    <p className={styles.detailName}>{selected.name}</p>
                    <p className={styles.detailFamily}>{selected.family}</p>
                    {selected.projects.length > 0 && (
                      <p className={styles.usedIn}>Used in {selected.projects.join(" and ")}</p>
                    )}
                  </div>
                ) : (
                  <p className={styles.hint}>
                    <span aria-hidden="true">↖</span>
                    Hover any element to see its logo
                  </p>
                )}
              </aside>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
