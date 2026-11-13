// Sign-in for the admin panel, with Auth.js and GitHub.
//
// How it works: GitHub confirms who is signing in and reports their numeric
// user id. Only the id in ADMIN_GITHUB_ID (mine) is let in. Anyone else is
// refused before a session is created. The session is a signed, encrypted
// cookie; nothing about sessions is stored in the database.

import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";

// Adds githubId to the session's TypeScript type.
declare module "next-auth" {
  interface Session {
    user: { githubId?: string } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Reads AUTH_GITHUB_ID and AUTH_GITHUB_SECRET from the environment.
  providers: [GitHub],
  pages: { signIn: "/admin/sign-in", error: "/admin/sign-in" },
  callbacks: {
    // Runs when GitHub sends the person back. Returning false refuses them.
    signIn({ profile }) {
      const adminId = process.env.ADMIN_GITHUB_ID;
      return Boolean(adminId) && String(profile?.id) === adminId;
    },
    // Copies the GitHub id into the cookie at sign-in ...
    jwt({ token, profile }) {
      if (profile?.id) token.githubId = String(profile.id);
      return token;
    },
    // ... and from the cookie into the session object the app reads.
    session({ session, token }) {
      session.user.githubId = typeof token.githubId === "string" ? token.githubId : undefined;
      return session;
    },
  },
});
