// The inbox for the contact form, newest first.

import { desc } from "drizzle-orm";
import { db } from "@/db/client";
import { messages } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { ConfirmDelete } from "../../_components/ConfirmDelete";
import { deleteMessage, markMessage } from "./actions";

// The server runs in UTC, so the time zone is named here.
const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" });

export default async function MessagesPage() {
  await requireAdmin();
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Messages</h1>
          <p className="a-lead">Sent through the contact form. Only you can see them. The newest 200 are shown.</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="a-empty">No messages yet.</p>
      ) : (
        <ul className="a-list">
          {rows.map((row) => (
            <li key={row.id} className="a-item">
              <div className="a-item-text">
                <p className="a-item-title">
                  {row.name}
                  {!row.readAt && <span className="a-new">New</span>}
                </p>
                <p className="a-item-sub">
                  {row.email} · {when.format(row.createdAt)}
                </p>
                <p className="a-message">{row.message}</p>
              </div>
              <div className="a-item-tools">
                <a href={`mailto:${row.email}`} className="a-btn a-btn-small">
                  Reply<span className="sr-only"> to {row.name}</span>
                </a>
                <form action={markMessage.bind(null, row.id, !row.readAt)}>
                  <button type="submit" className="a-btn a-btn-quiet a-btn-small">
                    {row.readAt ? "Mark as unread" : "Mark as read"}
                  </button>
                </form>
                <ConfirmDelete action={deleteMessage.bind(null, row.id)} name={`the message from ${row.name}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
