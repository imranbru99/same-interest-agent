import { formatDay } from "@/lib/format";
import { namesFromField, statusLabel } from "@/lib/words";

export function Flash({ notice, error }: { notice?: string; error?: string }) {
  if (error) return <p className="note-bad" role="alert">{error}</p>;
  if (notice) return <p className="note-ok" role="status">{notice}</p>;
  return null;
}

export function Intro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function MustardTicket({
  word,
  namesFiled,
  status,
  pinnedOn,
  member,
  showNames = true,
}: {
  word: string;
  namesFiled: string;
  status: string;
  pinnedOn: Date;
  member?: string;
  showNames?: boolean;
}) {
  const names = namesFromField(namesFiled);
  return (
    <article className="ticket">
      <p className="kicker">Interest word</p>
      <h2 className="ticket-word">{word}</h2>
      {showNames && status === "filed" && names.length > 0 ? (
        <ul className="name-list">
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ) : null}
      {showNames && status === "filed" && names.length === 0 ? <p>No other member typed this word.</p> : null}
      {showNames && status !== "filed" ? <p>Waiting for SAME_WORD to file names.</p> : null}
      {!showNames ? <p>Names of other members stay on the signed-in ticket.</p> : null}
      <p className="ticket-meta">
        {member ? `${member} · ` : null}
        Pinned {formatDay(pinnedOn)} · {showNames ? statusLabel(status) : "Public word"}
      </p>
    </article>
  );
}

export function StatusPill({ status }: { status: string }) {
  const kind = status === "filed" ? "pill-filed" : "pill-pending";
  return <span className={`pill ${kind}`}>{statusLabel(status)}</span>;
}
