import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Closed desk" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap site-main">
      <p className="kicker">Closed</p>
      <h1>This desk is closed to your role.</h1>
      <p>Staff cannot edit roles or delete accounts. Members stay on their own ticket.</p>
      <div className="actions">
        <Link className="btn" href="/desk">Member ticket</Link>
        <Link className="btn btn-ghost" href="/">Public board</Link>
      </div>
    </main>
  );
}
