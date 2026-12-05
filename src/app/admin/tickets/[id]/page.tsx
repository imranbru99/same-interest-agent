import { notFound } from "next/navigation";
import { Flash, Intro, MustardTicket } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { deleteTicket, queueTicket, saveMemberTicket } from "@/server/ticket-actions";
import { requirePermission } from "@/server/session";

export default async function TicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("tickets.read.all");
  const { id } = await params;
  const query = await readNotes(searchParams);
  const ticket = await prisma.interestTicket.findUnique({
    where: { id },
    include: { user: true, hellos: { orderBy: { createdAt: "desc" } } },
  });
  if (!ticket) notFound();
  return (
    <>
      <Intro kicker={ticket.user.name} title={ticket.typedWord} lede="Names below are the other members who typed this exact word." />
      <Flash notice={query.notice} error={query.error} />
      <MustardTicket
        word={ticket.typedWord}
        namesFiled={ticket.namesFiled}
        status={ticket.fileStatus}
        pinnedOn={ticket.pinnedOn}
        member={ticket.user.name}
      />
      <form className="fields" action={saveMemberTicket} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="userId" value={ticket.userId} />
        <input type="hidden" name="back" value={`/admin/tickets/${ticket.id}`} />
        <label>Interest word<input name="interest" required pattern="[A-Za-z]{2,32}" defaultValue={ticket.typedWord} /></label>
        <label>Pin date<input name="pinnedOn" type="date" required defaultValue={formatDay(ticket.pinnedOn)} /></label>
        <button className="btn" type="submit">Save word</button>
      </form>
      <form action={queueTicket}>
        <input type="hidden" name="id" value={ticket.id} />
        <button className="btn btn-ghost" type="submit">Queue SAME_WORD</button>
      </form>
      {ticket.hellos.length > 0 ? (
        <section>
          <h2>Hellos</h2>
          <ul>
            {ticket.hellos.map((hello) => (
              <li key={hello.id}>{hello.namedPerson}: {hello.sentence}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <form action={deleteTicket}>
        <input type="hidden" name="id" value={ticket.id} />
        <label className="check">
          <input type="checkbox" name="confirm" value="yes" />
          Lift this ticket
        </label>
        <button className="btn btn-danger" type="submit">Lift ticket</button>
      </form>
    </>
  );
}
