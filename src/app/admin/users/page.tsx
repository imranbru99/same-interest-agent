import Link from "next/link";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { requirePermission } from "@/server/session";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; q?: string }>;
}) {
  await requirePermission("users.read");
  const query = await readNotes(searchParams);
  const q = query.q.trim();
  const users = await prisma.user.findMany({
    where: q
      ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] }
      : {},
    include: { role: true, ticket: { select: { typedWord: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <Intro kicker="Accounts" title="People on the board" lede="Tickets show display names. This directory is the only place emails are listed." />
      <Flash notice={query.notice} error={query.error} />
      <form className="filters" method="get">
        <label>Search<input name="q" defaultValue={q} /></label>
        <button className="btn" type="submit">Filter</button>
        <Link className="btn btn-ghost" href="/admin/users/new">New account</Link>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Word</th><th>Active</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user.ticket?.typedWord || "—"}</td>
                <td>{user.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
