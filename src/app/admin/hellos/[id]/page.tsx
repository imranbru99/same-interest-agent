import { notFound } from "next/navigation";
import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export default async function AdminHelloPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("hellos.read.all");
  const { id } = await params;
  const hello = await prisma.helloRequest.findUnique({
    where: { id },
    include: { user: true, ticket: true },
  });
  if (!hello) notFound();
  return (
    <>
      <Intro kicker={hello.user.name} title={hello.namedPerson} lede={hello.sentence} />
      <dl className="meta">
        <dt>Word</dt><dd>{hello.ticket.typedWord}</dd>
        <dt>Filed</dt><dd>{formatWhen(hello.createdAt)}</dd>
        <dt>Delivery</dt><dd>None. The sentence is the whole record.</dd>
      </dl>
    </>
  );
}
