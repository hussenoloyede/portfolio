// Shown for a moment while an admin page checks the session and reads the
// database. A loading.tsx file also tells Next.js that the pages below it are
// built per request, which pages that read cookies have to be.

export default function Loading() {
  return (
    <p className="a-note" style={{ padding: 40 }}>
      Loading…
    </p>
  );
}
