"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap site-main">
      <p className="kicker">Board pause</p>
      <h1>This ticket did not finish drawing.</h1>
      <p>The page stopped. Names already filed on the board were not changed from this screen.</p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <div className="actions">
        <button className="btn" type="button" onClick={() => reset()}>Try again</button>
        <a className="btn btn-ghost" href="/server-error">Read the server note</a>
      </div>
    </main>
  );
}
