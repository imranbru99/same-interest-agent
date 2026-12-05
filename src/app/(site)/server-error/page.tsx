import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Server note",
  description: "What to do when a Same Interest page fails while tickets remain stored.",
};

export default function ServerErrorPage() {
  return (
    <div className="wrap prose">
      <p className="kicker">Server note</p>
      <h1>If a page fails, the tickets stay put.</h1>
      <p>
        A failed render does not delete interest words or hello records. Retry the page. If the office queue was mid-run,
        open Jobs and run due SAME_WORD work again. A skipped run with wordEnabled off does not rewrite names.
      </p>
      <p>This note is a normal page. It is not an error thrown by the server.</p>
      <div className="actions">
        <Link className="btn" href="/">Return to the board</Link>
        <Link className="btn btn-ghost" href="/contact">Leave a note</Link>
      </div>
    </div>
  );
}
