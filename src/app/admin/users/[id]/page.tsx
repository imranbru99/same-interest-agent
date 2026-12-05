import { notFound } from "next/navigation";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { deleteUser, updateUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await readNotes(searchParams);
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, ticket: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  return (
    <>
      <Intro kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash notice={query.notice} error={query.error} />
      {user.ticket ? <p>Pinned word: {user.ticket.typedWord}. Filed names stay on the ticket, not on this form.</p> : <p>No ticket yet.</p>}
      <form className="fields" action={updateUser}>
        <input type="hidden" name="id" value={user.id} />
        <label>Display name<input name="name" required defaultValue={user.name} /></label>
        {actor.role === "ADMIN" ? (
          <label>
            Role
            <select name="roleId" defaultValue={user.roleId}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
        ) : (
          <p className="muted">Staff cannot edit roles. This account stays {user.role.name}.</p>
        )}
        <label className="check">
          <input type="checkbox" name="active" defaultChecked={user.active} />
          Active
        </label>
        <button className="btn" type="submit">Save account</button>
      </form>
      {actor.role === "ADMIN" ? (
        <form action={deleteUser}>
          <input type="hidden" name="id" value={user.id} />
          <label className="check">
            <input type="checkbox" name="confirm" value="yes" />
            Delete this account and its ticket
          </label>
          <button className="btn btn-danger" type="submit">Delete account</button>
        </form>
      ) : (
        <p className="disclaimer">Staff cannot delete users.</p>
      )}
    </>
  );
}
