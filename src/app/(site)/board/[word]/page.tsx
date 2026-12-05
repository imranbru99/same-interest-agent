import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { singleInterestWord } from "@/lib/words";

type Params = { params: Promise<{ word: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { word } = await params;
  return {
    title: word,
    description: `How many members pinned the interest word ${word}. Names stay on signed-in tickets.`,
  };
}

export default async function WordPage({ params }: Params) {
  const { word } = await params;
  const parsed = singleInterestWord(word);
  if (!parsed) notFound();
  const tickets = await prisma.interestTicket.findMany({
    where: { normalizedWord: parsed.normalized },
    select: { id: true, fileStatus: true, typedWord: true },
  });
  if (tickets.length === 0) notFound();
  const filed = tickets.filter((ticket) => ticket.fileStatus === "filed").length;

  return (
    <div className="wrap">
      <p className="kicker">Interest word</p>
      <h1 className="ticket-word" style={{ textTransform: "lowercase" }}>{tickets[0].typedWord}</h1>
      <p className="lede">
        {tickets.length} {tickets.length === 1 ? "member has" : "members have"} pinned this exact word.
        {filed} of those tickets have been filed by SAME_WORD. The public page does not list their names.
      </p>
      <p>
        Matching is the whole word. A different word, even one played in the same building, stays on its own card.
        Sign in to read the names SAME_WORD filed on your ticket.
      </p>
      <div className="actions">
        <Link className="btn" href="/login">Sign in</Link>
        <Link className="btn btn-ghost" href="/board">All words</Link>
      </div>
    </div>
  );
}
