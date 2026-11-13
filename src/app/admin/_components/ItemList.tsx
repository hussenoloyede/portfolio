// The list on every "collection" page (skills, projects ...). Each row has
// move up / move down, show or hide, edit and delete.
//
// A server component. The buttons are small forms whose action is a Server
// Action with its arguments already attached by .bind(), so the list works
// without any JavaScript of its own.

import Link from "next/link";
import { deleteItem, moveItem, toggleVisible, type ListKind } from "../_lib/list-actions";
import { ConfirmDelete } from "./ConfirmDelete";

export type ListRow = {
  id: number;
  title: string;
  subtitle: string;
  visible: boolean;
  thumb?: { imageUrl: string | null; text: string }; // small picture or letters on the left
};

type Props = {
  kind: ListKind;
  rows: ListRow[];
  sortable: boolean; // false for the timeline, which orders itself by date
  emptyText: string;
};

export function ItemList({ kind, rows, sortable, emptyText }: Props) {
  if (rows.length === 0) return <p className="a-empty">{emptyText}</p>;

  return (
    <ul className="a-list">
      {rows.map((row, index) => (
        <li key={row.id} className="a-item" data-hidden={!row.visible}>
          {row.thumb && (
            <span className="a-thumb" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {row.thumb.imageUrl ? <img src={row.thumb.imageUrl} alt="" /> : row.thumb.text}
            </span>
          )}

          <div className="a-item-text">
            <p className="a-item-title">{row.title}</p>
            <p className="a-item-sub">
              {row.subtitle}
              {!row.visible && " · hidden from the site"}
            </p>
          </div>

          <div className="a-item-tools">
            {sortable && (
              <>
                <form action={moveItem.bind(null, kind, row.id, "up")}>
                  <button type="submit" className="a-btn a-btn-quiet a-btn-small" disabled={index === 0} aria-label={`Move ${row.title} up`}>
                    ↑
                  </button>
                </form>
                <form action={moveItem.bind(null, kind, row.id, "down")}>
                  <button type="submit" className="a-btn a-btn-quiet a-btn-small" disabled={index === rows.length - 1} aria-label={`Move ${row.title} down`}>
                    ↓
                  </button>
                </form>
              </>
            )}
            <form action={toggleVisible.bind(null, kind, row.id)}>
              <button type="submit" className="a-btn a-btn-quiet a-btn-small">
                {row.visible ? "Hide" : "Show"}
                <span className="sr-only"> {row.title}</span>
              </button>
            </form>
            <Link href={`/admin/${kind}/${row.id}`} className="a-btn a-btn-quiet a-btn-small">
              Edit<span className="sr-only"> {row.title}</span>
            </Link>
            <ConfirmDelete action={deleteItem.bind(null, kind, row.id)} name={row.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}
