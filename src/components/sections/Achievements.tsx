// Proud moments: cards, or the empty state. A card can carry a picture,
// a number and a link to a certificate.

import type { Achievement } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  return (
    <section id="achievements" className="section">
      <div className="wrap">
        <SectionHeading index="06" label="Achievements" title="Proud moments." />

        {achievements.length === 0 ? (
          <EmptyState>Achievements will be listed here as I add them.</EmptyState>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {achievements.map((achievement, index) => (
              <li key={`${achievement.label}-${index}`} className="card rv flex flex-col overflow-hidden">
                {achievement.imageUrl && (
                  // A plain <img>: uploaded pictures have unknown sizes.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={achievement.imageUrl} alt={achievement.label} className="aspect-[16/9] w-full object-cover" />
                )}
                <div className="flex flex-1 items-start justify-between gap-6 p-7">
                  <div>
                    <p className="text-xl font-bold">{achievement.label}</p>
                    <p className="tag mt-2">{achievement.caption}</p>
                    <p className="mt-3 text-sm text-mute">{achievement.detail}</p>
                    {achievement.fileUrl && (
                      <a href={achievement.fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary mt-5">
                        Certificate <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                  {achievement.number !== null && (
                    <p className="text-6xl font-bold tracking-tighter">{achievement.number}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
