import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { createUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.write");
  const query = await readNotes(searchParams);
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const member = roles.find((role) => role.name === "USER");
  return (
    <>
      <Intro kicker="Accounts" title="New account" lede="Staff can create members only. Role changes are refused for staff." />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={createUser}>
        <label>Display name<input name="name" required minLength={2} /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required minLength={8} /></label>
        {actor.role === "ADMIN" ? (
          <label>
            Role
            <select name="roleId" defaultValue={member?.id}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
        ) : (
          <p className="muted">This account will be a member. Staff cannot assign another role.</p>
        )}
        <button className="btn" type="submit">Create account</button>
      </form>
    </>
  );
}
