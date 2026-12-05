import Link from "next/link";
import { Flash, Intro, MustardTicket } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { publicBrand } from "@/lib/settings";
import { HELLO_SENTENCE } from "@/lib/words";
import { requireUser } from "@/server/session";

export default async function DeskPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  const [brand, ticket, helloCount] = await Promise.all([
    publicBrand(),
    prisma.interestTicket.findUnique({ where: { userId: user.id } }),
    prisma.helloRequest.count({ where: { userId: user.id } }),
  ]);

  return (
    <>
      <Intro
        kicker="Your ticket"
        title={ticket ? ticket.typedWord : "No word yet"}
        lede={`wordEnabled is ${brand.wordEnabled ? "on" : "off"}. SAME_WORD files other members' names only while that flag is on.`}
      />
      <Flash notice={query.notice} error={query.error} />
      {ticket ? (
        <MustardTicket
          word={ticket.typedWord}
          namesFiled={ticket.namesFiled}
          status={ticket.fileStatus}
          pinnedOn={ticket.pinnedOn}
          member={user.name}
        />
      ) : (
        <p className="empty">You have not pinned a word. Add one letter-only interest and the office can run SAME_WORD.</p>
      )}
      <div className="actions">
        <Link className="btn" href="/desk/ticket">{ticket ? "Change the word" : "Pin a word"}</Link>
        <Link className="btn btn-ghost" href="/desk/hellos/new">File a hello</Link>
      </div>
      <p className="muted">{helloCount} hello {helloCount === 1 ? "request" : "requests"} on file. {HELLO_SENTENCE}</p>
    </>
  );
}
