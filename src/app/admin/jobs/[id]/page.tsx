import { notFound } from "next/navigation";
import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <Intro kicker={job.status} title={job.type} lede={job.result || "No result stored yet."} />
      <dl className="meta">
        <dt>Run at</dt><dd>{formatWhen(job.runAt)}</dd>
        <dt>Attempts</dt><dd>{job.attempts}</dd>
        <dt>Queued by</dt><dd>{job.createdBy?.name || "System"}</dd>
        <dt>Payload</dt><dd><code>{job.payload}</code></dd>
        <dt>Error</dt><dd>{job.lastError || "None"}</dd>
      </dl>
    </>
  );
}
