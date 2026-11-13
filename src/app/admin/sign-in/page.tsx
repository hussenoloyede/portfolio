// The admin's front door. One button: sign in with GitHub.

import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { getAdmin } from "@/lib/admin";

// The settings sign-in needs. Only their names are ever shown, never values.
const NEEDED = ["AUTH_SECRET", "AUTH_GITHUB_ID", "AUTH_GITHUB_SECRET", "ADMIN_GITHUB_ID", "DATABASE_URL"];

async function signInWithGitHub() {
  "use server";
  await signIn("github", { redirectTo: "/admin" });
}

type Props = { searchParams: Promise<{ error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const missing = NEEDED.filter((name) => !process.env[name]);

  // Already signed in as me: go straight to the panel.
  if (missing.length === 0 && (await getAdmin())) redirect("/admin");

  const { error } = await searchParams;

  return (
    <main className="a-main" style={{ margin: "0 auto", maxWidth: 460, paddingTop: 96 }}>
      <h1 className="a-title">Admin</h1>
      <p className="a-lead">Sign in with the GitHub account that owns this site.</p>

      {/* Auth.js sends people here with ?error=AccessDenied when the account is not mine. */}
      {error && (
        <p className="a-banner" role="alert" style={{ marginTop: 20 }}>
          {error === "AccessDenied" ? "Not allowed. This GitHub account can't open the admin panel." : "Sign-in didn't work. Try again."}
        </p>
      )}

      {missing.length > 0 ? (
        <div className="a-banner" role="alert" style={{ marginTop: 20 }}>
          <p>Sign-in is not set up yet. These settings are missing from .env.local (or from Vercel):</p>
          <ul style={{ marginTop: 8, paddingLeft: 18, listStyle: "disc" }}>
            {missing.map((name) => (
              <li key={name}>
                <code>{name}</code>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <form action={signInWithGitHub} style={{ marginTop: 24 }}>
          <button type="submit" className="a-btn">
            Sign in with GitHub
          </button>
        </form>
      )}

      <p className="a-note" style={{ marginTop: 28 }}>
        <Link href="/" style={{ textDecoration: "underline" }}>
          Back to the site
        </Link>
      </p>
    </main>
  );
}
