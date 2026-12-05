import Link from "next/link";
import { Flash, Intro, StatusPill } from "@/components/ui";
import { prisma } from "@/lib/db";
import { namesFromField } from "@/lib/words";
import { readNotes } from "@/lib/query";
import { requirePermission } from "@/server/session";

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; q?: string; status?: string }>;
}) {
  await requirePermission("tickets.read.all");
  const query = await readNotes(searchParams);
  const tickets = await prisma.interestTicket.findMany({
    where: {
      ...(query.status === "filed" || query.status === "pending" ? { fileStatus: query.status } : {}),
      ...(query.q ? { normalizedWord: { contains: query.q.trim().toLowerCase() } } : {}),
    },
    include: { user: { select: { name: true } } },
    orderBy: { pinnedOn: "desc" },
  });
  return (
    <>
      <Intro kicker="Tickets" title="Every pinned word" lede="The names column is other members only. Email is not on this table." />
      <Flash notice={query.notice} error={query.error} />
      <form className="filters" method="get">
        <label>Word<input name="q" defaultValue={query.q} /></label>
        <label>
          Status
          <select name="status" defaultValue={query.status}>
            <option value="">Any</option>
            <option value="filed">Filed</option>
            <option value="pending">Waiting</option>
          </select>
        </label>
        <button className="btn" type="submit">Filter</button>
        <Link className="btn btn-ghost" href="/admin/tickets/new">Pin for a member</Link>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Member</th><th>Word</th><th>Names</th><th>Status</th></tr></thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td><Link href={`/admin/tickets/${ticket.id}`}>{ticket.user.name}</Link></td>
                <td>{ticket.typedWord}</td>
                <td>{namesFromField(ticket.namesFiled).join(", ") || "—"}</td>
                <td><StatusPill status={ticket.fileStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
