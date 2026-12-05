import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay, todayInput } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { saveOwnTicket } from "@/server/ticket-actions";
import { requireUser } from "@/server/session";

export default async function PinPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  const ticket = await prisma.interestTicket.findUnique({ where: { userId: user.id } });
  return (
    <>
      <Intro
        kicker="Pin"
        title="Type one interest word"
        lede="Letters only. Changing the word clears filed names and queues SAME_WORD again."
      />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={saveOwnTicket}>
        <label>
          Interest word
          <input name="interest" required pattern="[A-Za-z]{2,32}" defaultValue={ticket?.typedWord ?? ""} />
        </label>
        <label>
          Pin date
          <input name="pinnedOn" type="date" required defaultValue={ticket ? formatDay(ticket.pinnedOn) : todayInput()} />
        </label>
        <button className="btn" type="submit">Save the ticket</button>
      </form>
    </>
  );
}
