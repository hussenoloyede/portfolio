// The picture on the right of an open Work panel.
//
// If the project has a screenshot, show the first one.
// If it has none, show a small grey drawing that hints at what the product
// does, and label it "Illustrative UI" so nobody takes it for a screenshot.

import type { Project } from "@/lib/content";
import styles from "./ProjectVisual.module.css";

export function ProjectVisual({ project }: { project: Project }) {
  const screenshot = project.screenshots[0];

  if (screenshot) {
    return (
      <figure className={styles.frame}>
        {/* A plain <img>: screenshots will come from uploaded files with unknown sizes. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={screenshot} alt={`Screenshot of ${project.title}`} className={styles.screenshot} />
      </figure>
    );
  }

  return (
    <figure className={styles.frame} aria-label={`Illustrative drawing for ${project.title}, not a screenshot`}>
      <div className={styles.window} aria-hidden="true">
        {project.id === "toolfleet" ? <RolloutMock /> : project.id === "teduh-claims" ? <ClaimMock /> : <PlainMock />}
      </div>
      <figcaption className={styles.caption}>Illustrative UI</figcaption>
    </figure>
  );
}

// ToolFleet: a fleet of 40 tools, the first few already updated (the canary
// group), and a rollout waiting for a person to approve the rest.
function RolloutMock() {
  const tools = Array.from({ length: 40 }, (_, index) => index);

  return (
    <>
      <p className={styles.label}>Rollout · Canary stage</p>
      <div className={styles.tools}>
        {tools.map((index) => (
          <span key={index} data-done={index < 4} />
        ))}
      </div>
      <div className={styles.meter}>
        <span style={{ width: "10%" }} />
      </div>
      <p className={styles.pill}>Awaiting approval</p>
    </>
  );
}

// Teduh Claims: one claim moving through its steps.
function ClaimMock() {
  const steps = ["Submitted", "Under review", "More info needed", "Approved"];

  return (
    <>
      <p className={styles.label}>Claim · Timeline</p>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step} data-current={index === steps.length - 1}>
            <span className={styles.dot} />
            <span className={styles.stepName}>{step}</span>
            <span className={styles.bar} />
          </li>
        ))}
      </ol>
      <p className={styles.pill}>Approved</p>
    </>
  );
}

// Any other project: a neutral page skeleton.
function PlainMock() {
  return (
    <>
      <p className={styles.label}>App · Overview</p>
      <div className={styles.skeleton}>
        <span style={{ width: "70%" }} />
        <span style={{ width: "92%" }} />
        <span style={{ width: "56%" }} />
        <span style={{ width: "80%" }} />
      </div>
    </>
  );
}
