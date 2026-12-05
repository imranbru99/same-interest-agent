import Link from "next/link";
import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({
    include: { permissions: true, _count: { select: { users: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <Intro kicker="Roles" title="ADMIN, STAFF, USER" lede="Staff can read this list. Saving a role is refused for staff in the server action." />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Role</th><th>People</th><th>Permissions</th></tr></thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td><Link href={`/admin/roles/${role.id}`}>{role.name}</Link></td>
                <td>{role._count.users}</td>
                <td>{role.permissions.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
