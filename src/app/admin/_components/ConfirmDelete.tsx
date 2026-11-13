"use client";

// Delete with a second step. The first press only reveals "Delete for good"
// and "Keep it", so one slip of the mouse can't remove anything.

import { useState } from "react";

type Props = {
  action: () => Promise<void>; // a server action with its arguments already bound
  name: string;
};

export function ConfirmDelete({ action, name }: Props) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="a-btn a-btn-quiet a-btn-small" onClick={() => setAsking(true)}>
        Delete<span className="sr-only"> {name}</span>
      </button>
    );
  }

  return (
    <form action={action} className="a-item-tools">
      <button type="submit" className="a-btn a-btn-danger a-btn-small">
        Delete for good
      </button>
      <button type="button" className="a-btn a-btn-quiet a-btn-small" onClick={() => setAsking(false)}>
        Keep it
      </button>
    </form>
  );
}
