import { notFound } from "next/navigation";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { readNotes } from "@/lib/query";
import { updateRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await readNotes(searchParams);
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permission.key));
  return (
    <>
      <Intro kicker="Role" title={role.name} lede={role.description} />
      <Flash notice={query.notice} error={query.error} />
      {actor.role === "STAFF" ? <p className="disclaimer">Staff cannot edit roles. The form below is refused if it is submitted.</p> : null}
      <form className="fields" action={updateRole}>
        <input type="hidden" name="id" value={role.id} />
        <label>Description<textarea name="description" defaultValue={role.description} required /></label>
        <fieldset className="checks">
          <legend>Permissions</legend>
          {PERMISSIONS.map((permission) => (
            <label className="check" key={permission.key}>
              <input type="checkbox" name="permission" value={permission.key} defaultChecked={held.has(permission.key)} />
              <span><strong>{permission.name}</strong> — {permission.description}</span>
            </label>
          ))}
        </fieldset>
        <button className="btn" type="submit">Save role</button>
      </form>
    </>
  );
}
