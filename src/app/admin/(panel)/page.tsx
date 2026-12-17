// The admin's first page: one card per kind of content, with a count.

import Link from "next/link";
import { count, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { achievements, certifications, messages, projects, skills, timeline } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

export default async function AdminHome() {
  const admin = await requireAdmin();

  // Five small "how many rows" queries, run at the same time.
  const [skillCount, projectCount, timelineCount, certificationCount, achievementCount] = await Promise.all(
    [skills, projects, timeline, certifications, achievements].map(async (table) => {
      const [row] = await db.select({ value: count() }).from(table);
      return row.value;
    }),
  );

  const [unread] = await db.select({ value: count() }).from(messages).where(isNull(messages.readAt));

  const cards = [
    { href: "/admin/messages", label: "Unread messages", count: unread.value, note: "Sent through the contact form" },
    { href: "/admin/profile", label: "Profile and bio", count: null, note: "Name, role, bio, links, résumé, photo, ID card" },
    { href: "/admin/skills", label: "Skills", count: skillCount, note: "The tiles in the Stack table" },
    { href: "/admin/projects", label: "Projects", count: projectCount, note: "Tech stack, links and screenshots" },
    { href: "/admin/timeline", label: "Education and experience", count: timelineCount, note: "Sorted by date for you" },
    { href: "/admin/certifications", label: "Certifications", count: certificationCount, note: "With an optional file" },
    { href: "/admin/achievements", label: "Proud moments", count: achievementCount, note: "With a picture or certificate" },
  ];

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Overview</h1>
          <p className="a-lead">
            Signed in as {admin.name ?? "the site owner"}. Anything you save here shows on the site straight away, with no redeploy.
          </p>
        </div>
      </div>
      <div className="a-cards">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="a-card">
            {card.count !== null && <p className="a-card-count">{card.count}</p>}
            <p className="a-item-title">{card.label}</p>
            <p className="a-item-sub">{card.note}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
