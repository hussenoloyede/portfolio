// Wraps every /admin page. It loads the admin's own stylesheet, so none of
// this CSS is sent to visitors of the public site.

import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin · Hussein Oloyede",
  robots: { index: false, follow: false }, // keep the admin out of search engines
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin">{children}</div>;
}
