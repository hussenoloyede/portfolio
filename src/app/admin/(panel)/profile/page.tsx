import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { profile } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  await requireAdmin();
  const [row] = await db.select().from(profile).where(eq(profile.id, 1));

  return (
    <>
      <h1 className="a-title">Profile and bio</h1>
      <p className="a-lead" style={{ marginBottom: 24 }}>
        Everything about you that isn&apos;t a list: the hero text, the bio, your links, the résumé, your photo and the ID card.
      </p>
      {row ? <ProfileForm row={row} /> : <p className="a-empty">The profile row is missing. Run: npm run db:seed</p>}
    </>
  );
}
