import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { HELLO_SENTENCE, namesFromField } from "@/lib/words";
import { fileHello } from "@/server/hello-actions";
import { requireUser } from "@/server/session";

export default async function NewHelloPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  const ticket = await prisma.interestTicket.findUnique({ where: { userId: user.id } });
  const names = ticket && ticket.fileStatus === "filed" ? namesFromField(ticket.namesFiled) : [];
  return (
    <>
      <Intro
        kicker="Hello"
        title="File a hello"
        lede={HELLO_SENTENCE}
      />
      <Flash notice={query.notice} error={query.error} />
      {!ticket ? <p className="empty">Pin a word before you file a hello.</p> : null}
      {ticket && ticket.fileStatus !== "filed" ? <p className="empty">SAME_WORD has not filed names on this ticket yet.</p> : null}
      {ticket && ticket.fileStatus === "filed" && names.length === 0 ? (
        <p className="empty">No other member typed {ticket.typedWord}, so there is no name to choose.</p>
      ) : null}
      {names.length > 0 ? (
        <form className="fields" action={fileHello}>
          <label>
            Name on your ticket
            <select name="namedPerson" required defaultValue={names[0]}>
              {names.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
          <p className="muted">The stored sentence is fixed. This form has no message box.</p>
          <button className="btn" type="submit">Save the hello</button>
        </form>
      ) : null}
    </>
  );
}
