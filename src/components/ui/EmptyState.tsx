// The honest "nothing here yet" box. A section with no entries shows this
// instead of made-up items.

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="empty rv">{children}</p>;
}
