import Link from "next/link";
import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export default async function AdminHome() {
  const actor = await requireDesk();
  const [brand, tickets, pending, hellos, users, jobs] = await Promise.all([
    publicBrand(),
    prisma.interestTicket.count(),
    prisma.interestTicket.count({ where: { fileStatus: "pending" } }),
    prisma.helloRequest.count(),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
  ]);
  return (
    <>
      <Intro
        kicker={`Office · ${actor.role}`}
        title="The green board"
        lede={`wordEnabled is ${brand.wordEnabled ? "on" : "off"}. SAME_WORD files names only while that flag is on.`}
      />
      <section className="stats">
        <article className="stat"><b>{tickets}</b> tickets</article>
        <article className="stat"><b>{pending}</b> waiting</article>
        <article className="stat"><b>{hellos}</b> hellos</article>
        <article className="stat"><b>{users}</b> accounts</article>
      </section>
      <p>{jobs} SAME_WORD {jobs === 1 ? "job is" : "jobs are"} waiting.</p>
      <div className="actions">
        <Link className="btn" href="/admin/jobs">Run the queue</Link>
        <Link className="btn btn-ghost" href="/admin/tickets">Tickets</Link>
        <Link className="btn btn-ghost" href="/admin/settings">wordEnabled</Link>
      </div>
    </>
  );
}
