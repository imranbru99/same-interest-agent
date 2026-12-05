import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { requireUser } from "@/server/session";

export default async function HelloDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await readNotes(searchParams);
  const hello = await prisma.helloRequest.findFirst({
    where: { id, userId: user.id },
    include: { ticket: true },
  });
  if (!hello) notFound();
  return (
    <>
      <Intro kicker="Hello" title={hello.namedPerson} lede={hello.sentence} />
      <Flash notice={query.notice} error={query.error} />
      <dl className="meta">
        <dt>Word</dt><dd>{hello.ticket.typedWord}</dd>
        <dt>Name</dt><dd>{hello.namedPerson}</dd>
        <dt>Sentence</dt><dd>{hello.sentence}</dd>
        <dt>Filed</dt><dd>{formatWhen(hello.createdAt)}</dd>
      </dl>
      <p><Link href="/desk/hellos">All hellos</Link></p>
    </>
  );
}
