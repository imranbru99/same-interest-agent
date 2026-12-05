import Link from "next/link";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { requireUser } from "@/server/session";

export default async function HellosPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  const hellos = await prisma.helloRequest.findMany({
    where: { userId: user.id },
    include: { ticket: { select: { typedWord: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <Intro kicker="Hellos" title="Requests that stay here" lede="Each row is a name and the sentence the app stored. Nothing was sent." />
      <Flash notice={query.notice} error={query.error} />
      <div className="actions"><Link className="btn" href="/desk/hellos/new">File a hello</Link></div>
      {hellos.length === 0 ? <p className="empty">You have not filed a hello.</p> : null}
      {hellos.length > 0 ? (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>When</th><th>Word</th><th>Name</th><th>Sentence</th></tr>
            </thead>
            <tbody>
              {hellos.map((hello) => (
                <tr key={hello.id}>
                  <td><Link href={`/desk/hellos/${hello.id}`}>{formatWhen(hello.createdAt)}</Link></td>
                  <td>{hello.ticket.typedWord}</td>
                  <td>{hello.namedPerson}</td>
                  <td>{hello.sentence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
