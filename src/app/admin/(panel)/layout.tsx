// The frame around the signed-in pages: a list of sections on the left.
//
// "(panel)" is a route group. The brackets keep the folder name out of the
// URL, so this layout wraps /admin, /admin/skills and the rest, but not
// /admin/sign-in.
//
// The frame checks the session before it draws anything, so a visitor who is
// not signed in receives only the word "Loading…" and then the sign-in page.
// Each page still runs requireAdmin() itself: a layout is not run again when
// moving between the pages inside it, so the layout check alone isn't enough.

import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/auth";
import { requireAdmin } from "@/lib/admin";

const SECTIONS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/profile", label: "Profile and bio" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/timeline", label: "Education and experience" },
  { href: "/admin/certifications", label: "Certifications" },
  { href: "/admin/achievements", label: "Proud moments" },
];

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/admin/sign-in" });
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  // Reading the session makes this part "per request". Suspense lets Next.js
  // send the fallback first and stream the frame in once the check is done.
  return (
    <Suspense fallback={<p className="a-note" style={{ padding: 40 }}>Loading…</p>}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}

async function Frame({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="a-shell">
      <nav className="a-side" aria-label="Admin sections">
        <span className="a-brand">Portfolio admin</span>
        {SECTIONS.map((section) => (
          <Link key={section.href} href={section.href}>
            {section.label}
          </Link>
        ))}
        <a href="/" target="_blank" rel="noreferrer" className="a-push">
          View the site ↗
        </a>
        <form action={signOutAction}>
          <button type="submit" className="a-linkbutton">
            Sign out
          </button>
        </form>
      </nav>
      <main className="a-main">{children}</main>
    </div>
  );
}
