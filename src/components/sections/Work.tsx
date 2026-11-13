"use client";

// Work as an expanding gallery.
//
// Every project is a tall panel. One panel is open and wide; the rest fold
// into slim "spines" showing a number, the title turned on its side, and a +.
// Hover, focus or tap a spine and that panel opens while the old one folds.
// On phones the same panels stack into a vertical accordion.
//
// The only state is which project is open (openId).

import { useState } from "react";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { TechLogo } from "@/components/ui/TechLogo";
import { ProjectVisual } from "./ProjectVisual";
import styles from "./Work.module.css";

const MAX_TECH_CHIPS = 6;
const DESKTOP = "(min-width: 1100px)"; // keep in step with the media query in the CSS file

type Props = {
  projects: Project[];
  // Skill name -> logo image, so a tech chip can show the same logo as the Skills table.
  logos: Record<string, string | null>;
};

export function Work({ projects, logos }: Props) {
  const [openId, setOpenId] = useState<string | null>(projects[0]?.id ?? null);

  // Hover opens a panel only in the side-by-side desktop layout. In the
  // stacked layout, opening a panel moves the ones below it, so the pointer
  // would land on a different panel and open that one too.
  function openOnHover(id: string) {
    if (window.matchMedia(DESKTOP).matches) setOpenId(id);
  }

  return (
    <section id="work" className="section">
      <div className="wrap">
        <div className={styles.head}>
          <SectionHeading index="03" label="Selected work" title="Projects." />
          {projects.length > 0 && (
            <p className={`${styles.intro} rv`}>
              {projects.length} {projects.length === 1 ? "project" : "projects"}. Hover or tap a panel to open it.
            </p>
          )}
        </div>

        {projects.length === 0 ? (
          <EmptyState>Projects will be listed here as I add them.</EmptyState>
        ) : (
          // --n tells the CSS how many panels there are, so it can work out
          // how wide the open one will be.
          <ul className={`${styles.gallery} rv`} style={{ "--n": projects.length } as CSSProperties}>
            {projects.map((project, index) => {
              const open = project.id === openId;
              const number = String(index + 1).padStart(2, "0");
              const shownTech = project.tech.slice(0, MAX_TECH_CHIPS);
              const hiddenTech = project.tech.length - shownTech.length;

              return (
                <li
                  key={project.id}
                  className={styles.panel}
                  data-open={open}
                  onMouseEnter={() => openOnHover(project.id)}
                >
                  {/* The spine is a real button, so keyboard and touch can open a panel too. */}
                  <button
                    type="button"
                    className={styles.spine}
                    aria-expanded={open}
                    aria-controls={`work-${project.id}`}
                    onClick={() => setOpenId(project.id)}
                    onFocus={() => setOpenId(project.id)}
                  >
                    <span className={styles.spineNumber}>{number}</span>
                    <span className={styles.spineTitle}>{project.title}</span>
                    <span className={styles.plus} aria-hidden="true">
                      +
                    </span>
                  </button>

                  {/* inert: a folded panel's links can't be tabbed to or read out. */}
                  <div id={`work-${project.id}`} className={styles.reveal} inert={!open}>
                    <div className={styles.body}>
                      <div className={styles.text}>
                        <div className={styles.topRow}>
                          <p className="tag">
                            <span>{number}</span>
                            <span className="tag-rule" aria-hidden="true" />
                            <span>{project.kicker}</span>
                          </p>
                          <span className={styles.status} data-status={project.status}>
                            {project.status}
                          </span>
                        </div>

                        <h3 className={styles.title}>{project.title}</h3>
                        <p className={styles.description}>{project.description}</p>
                        {project.note && <p className={styles.note}>{project.note}</p>}

                        <ul className={styles.features}>
                          {project.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>

                        <ul className={styles.tech}>
                          {shownTech.map((tech) => {
                            const logoUrl = logos[tech] ?? null;
                            return (
                              <li key={tech}>
                                {logoUrl && <TechLogo logoUrl={logoUrl} icon={null} symbol="" size={14} />}
                                {tech}
                              </li>
                            );
                          })}
                          {hiddenTech > 0 && <li>+{hiddenTech}</li>}
                        </ul>

                        {/* A button only exists when its link exists. */}
                        <div className={styles.actions}>
                          {project.links.live && (
                            <a href={project.links.live} target="_blank" rel="noreferrer" className="btn btn-primary">
                              Live demo <span aria-hidden="true">↗</span>
                            </a>
                          )}
                          {project.links.code && (
                            <a
                              href={project.links.code}
                              target="_blank"
                              rel="noreferrer"
                              className={project.links.live ? "btn btn-secondary" : "btn btn-primary"}
                            >
                              View on GitHub <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </div>

                      <div className={styles.visual}>
                        <ProjectVisual project={project} />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
