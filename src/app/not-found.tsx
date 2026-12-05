import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap site-main">
      <p className="kicker">Missing slip</p>
      <h1>That page is not pinned on the board.</h1>
      <p>The address does not match a public page, a ticket, or an office desk.</p>
      <div className="actions">
        <Link className="btn" href="/">Back to the board</Link>
        <Link className="btn btn-ghost" href="/board">See interest words</Link>
      </div>
    </main>
  );
}
