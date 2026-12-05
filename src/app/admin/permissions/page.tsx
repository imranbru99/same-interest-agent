import { Intro } from "@/components/ui";
import { PERMISSIONS, STAFF_EXCLUDED } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export default async function PermissionsPage() {
  await requireDesk();
  return (
    <>
      <Intro kicker="Permissions" title="What each key allows" lede="Staff never hold user deletion or role editing." />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Key</th><th>Name</th><th>Staff</th></tr></thead>
          <tbody>
            {PERMISSIONS.map((permission) => (
              <tr key={permission.key}>
                <td>{permission.key}</td>
                <td>{permission.description}</td>
                <td>{STAFF_EXCLUDED.includes(permission.key) ? "Refused" : "Allowed"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
