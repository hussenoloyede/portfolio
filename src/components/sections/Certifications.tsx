// Certifications: a numbered list, or the empty state.
// A row links to the credential page and to the certificate file when they exist.

import type { Certification } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";

export function Certifications({ certifications }: { certifications: Certification[] }) {
  return (
    <section id="certifications" className="section border-y border-line bg-card">
      <div className="wrap">
        <SectionHeading index="04" label="Certifications" title="Certifications." />

        {certifications.length === 0 ? (
          <EmptyState>Certificates will be listed here as I add them.</EmptyState>
        ) : (
          <ol>
            {certifications.map((certification, index) => (
              <li key={`${certification.title}-${index}`} className="rv flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-5">
                <span className="font-mono text-xs text-mute">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-medium">{certification.title}</p>
                  <p className="text-sm text-mute">
                    {certification.issuer} · {certification.date}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {certification.credentialUrl && (
                    <a href={certification.credentialUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                      View credential <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {certification.fileUrl && (
                    <a href={certification.fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                      Certificate <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
