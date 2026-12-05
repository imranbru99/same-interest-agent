import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Interest words",
  description: "Words members have pinned. Names stay on the signed-in ticket.",
};

export default async function BoardPage() {
  const tickets = await prisma.interestTicket.findMany({
    select: { normalizedWord: true, typedWord: true, fileStatus: true },
    orderBy: { typedWord: "asc" },
  });
  const counts = new Map<string, { label: string; count: number; filed: number }>();
  for (const ticket of tickets) {
    const current = counts.get(ticket.normalizedWord) ?? { label: ticket.typedWord.toLowerCase(), count: 0, filed: 0 };
    current.count += 1;
    if (ticket.fileStatus === "filed") current.filed += 1;
    counts.set(ticket.normalizedWord, current);
  }
  const words = [...counts.entries()].sort((a, b) => a[1].label.localeCompare(b[1].label));

  return (
    <div className="wrap">
      <p className="kicker">Public board</p>
      <h1>Words on the felt.</h1>
      <p className="lede">Each card is an interest word a member typed. Open a word to see how many tickets share it. Names are not listed here.</p>
      {words.length === 0 ? <p className="empty">No words are pinned yet.</p> : null}
      <div className="grid-3">
        {words.map(([key, word]) => (
          <Link className="ticket" key={key} href={`/board/${key}`} style={{ textDecoration: "none" }}>
            <p className="kicker">Word</p>
            <h2 className="ticket-word">{word.label}</h2>
            <p>{word.count} {word.count === 1 ? "ticket" : "tickets"} · {word.filed} filed</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
