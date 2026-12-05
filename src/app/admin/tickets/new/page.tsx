import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { todayInput } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { saveMemberTicket } from "@/server/ticket-actions";
import { requirePermission } from "@/server/session";

export default async function NewTicketPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("tickets.write.all");
  const query = await readNotes(searchParams);
  const members = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  return (
    <>
      <Intro kicker="Tickets" title="Pin a word for a member" lede="One word. Saving queues SAME_WORD when the word is new or changed." />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={saveMemberTicket}>
        <input type="hidden" name="back" value="/admin/tickets/new" />
        <label>
          Member
          <select name="userId" required>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
        </label>
        <label>Interest word<input name="interest" required pattern="[A-Za-z]{2,32}" /></label>
        <label>Pin date<input name="pinnedOn" type="date" required defaultValue={todayInput()} /></label>
        <button className="btn" type="submit">Pin ticket</button>
      </form>
    </>
  );
}
