import Link from "next/link";
import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export default async function AdminHellosPage() {
  await requirePermission("hellos.read.all");
  const hellos = await prisma.helloRequest.findMany({
    include: { user: { select: { name: true } }, ticket: { select: { typedWord: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <Intro kicker="Hellos" title="Stored requests" lede="Every sentence on this desk is the no-message line. Nothing was delivered." />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>From</th><th>Word</th><th>Name</th><th>Sentence</th></tr></thead>
          <tbody>
            {hellos.map((hello) => (
              <tr key={hello.id}>
                <td><Link href={`/admin/hellos/${hello.id}`}>{formatWhen(hello.createdAt)}</Link></td>
                <td>{hello.user.name}</td>
                <td>{hello.ticket.typedWord}</td>
                <td>{hello.namedPerson}</td>
                <td>{hello.sentence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
