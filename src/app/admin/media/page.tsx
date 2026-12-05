import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { deleteSlip, saveSlip } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("content.write");
  const query = await readNotes(searchParams);
  const slips = await prisma.mediaSlip.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <Intro kicker="Slips" title="Ticket register" lede="Names of paper cuts used on the board. There is no file upload." />
      <Flash notice={query.notice} error={query.error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Name</th><th>Label</th><th>Note</th><th></th></tr></thead>
          <tbody>
            {slips.map((slip) => (
              <tr key={slip.id}>
                <td>{slip.name}</td>
                <td>{slip.label}</td>
                <td>{slip.note}</td>
                <td>
                  <form action={deleteSlip}>
                    <input type="hidden" name="id" value={slip.id} />
                    <button className="btn btn-ghost" type="submit">Remove</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Register a slip</h2>
      <form className="fields" action={saveSlip}>
        <label>Name<input name="name" required /></label>
        <label>Board label<input name="label" required placeholder="mustard-pin" /></label>
        <label>Note<textarea name="note" /></label>
        <button className="btn" type="submit">Register</button>
      </form>
    </>
  );
}
