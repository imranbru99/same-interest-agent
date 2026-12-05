"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0c241c", color: "#f6e7c1", fontFamily: "Georgia, serif", padding: "2rem" }}>
        <main id="main">
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase" }}>Same Interest</p>
          <h1>The green board lost its layout.</h1>
          <p>The app could not draw the page. Tickets already stored in the local database are still there.</p>
          {error.digest ? <p>Reference {error.digest}</p> : null}
          <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 0.9rem", background: "#e4b12c", color: "#1a2914", border: 0, borderRadius: "999px" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
