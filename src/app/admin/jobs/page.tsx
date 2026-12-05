import Link from "next/link";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { queueOpenTickets, runJobsNow } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await readNotes(searchParams);
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <>
      <Intro kicker="Jobs" title="SAME_WORD queue" lede="Pending jobs whose time has arrived will file names when wordEnabled is on." />
      <Flash notice={query.notice} error={query.error} />
      <div className="actions">
        <form action={runJobsNow}><button className="btn" type="submit">Run due jobs</button></form>
        <form action={queueOpenTickets}><button className="btn btn-ghost" type="submit">Queue waiting tickets</button></form>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Type</th><th>Status</th><th>When</th><th>Result</th></tr></thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td><Link href={`/admin/jobs/${job.id}`}>{job.type}</Link></td>
                <td>{job.status}</td>
                <td>{formatWhen(job.runAt)}</td>
                <td>{job.result || job.lastError || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
