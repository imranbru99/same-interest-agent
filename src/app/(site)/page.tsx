import type { Metadata } from "next";
import Link from "next/link";
import { MustardTicket } from "@/components/ui";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Mustard tickets on a green board",
  description: "Pin one interest word. SAME_WORD files the names of other members who typed that exact word.",
};

export default async function HomePage() {
  const [brand, filed, quotes] = await Promise.all([
    publicBrand(),
    prisma.interestTicket.findMany({
      where: { fileStatus: "filed" },
      orderBy: { pinnedOn: "asc" },
    }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  const tickets: typeof filed = [];
  const seen = new Set<string>();
  for (const ticket of filed) {
    if (seen.has(ticket.normalizedWord)) continue;
    seen.add(ticket.normalizedWord);
    tickets.push(ticket);
  }

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">{brand.companyName}</p>
          <h1>One word. The other names who typed it.</h1>
          <p className="lede">
            A member types a single interest word. SAME_WORD files the names of the other members who typed that exact word.
            The match is the whole word, and it ignores case. A hello request stays on the board: saved here, with no message sent.
          </p>
          <div className="actions">
            <Link className="btn" href="/register">Pin your word</Link>
            <Link className="btn btn-ghost" href="/how-it-works">See the rule</Link>
          </div>
          <p className="muted">wordEnabled is {brand.wordEnabled ? "on" : "off"}. When it is off, SAME_WORD leaves filed names unchanged.</p>
        </div>
        <div className="ticket-stack">
          {tickets.map((ticket) => (
            <MustardTicket
              key={ticket.id}
              word={ticket.typedWord}
              namesFiled=""
              status={ticket.fileStatus}
              pinnedOn={ticket.pinnedOn}
              showNames={false}
            />
          ))}
        </div>
      </section>
      <p className="disclaimer">
        The public board shows the word a member typed. Names of the other members stay on the signed-in ticket. This home sample hides those names.
        There is no email delivery, no chat, and no location.
      </p>
      <section className="grid-3">
        <article className="card">
          <h2>Whole word</h2>
          <p>Chess matches Chess and chess. It does not match a longer phrase, and it does not match rowing.</p>
        </article>
        <article className="card">
          <h2>Names only</h2>
          <p>The filed line is a display name. The ticket does not print an email address, a handle, or a place.</p>
        </article>
        <article className="card">
          <h2>Hello stays put</h2>
          <p>Filing a hello stores one sentence: Saved in this app. No message was sent.</p>
        </article>
      </section>
      <section className="grid-3" style={{ marginTop: "1rem" }}>
        {quotes.map((quote) => (
          <blockquote className="card" key={quote.id}>
            <p className="quote">{quote.quote}</p>
            <p className="muted">{quote.name}, {quote.role}</p>
          </blockquote>
        ))}
      </section>
    </div>
  );
}
