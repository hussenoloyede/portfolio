// The loading message for the admin's own pages.
//
// A loading.tsx file wraps the pages below it in a <Suspense> boundary.
// When I click a link in the sidebar, the sidebar stays and this message
// shows at once in the main area while the server checks the session and
// reads the database. Without it, the click seems to do nothing until the
// new page is ready. (Similar to a placeholder in Angular's @defer block.)
//
// Next.js checks every folder that holds a page.tsx on its own, so each of
// those folders has a one-line loading.tsx that re-exports this file:
// skills/loading.tsx, skills/[id]/loading.tsx and so on.

export default function PanelLoading() {
  return (
    <p className="a-note" role="status">
      Loading…
    </p>
  );
}
