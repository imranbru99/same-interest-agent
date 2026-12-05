import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true } } },
  });
  return (
    <>
      <Intro kicker="Notices" title="In-app notices" lede="Filed when SAME_WORD changes a ticket and the member asked to be told." />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>Member</th><th>Title</th><th>Body</th></tr></thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td>{formatWhen(note.createdAt)}</td>
                <td>{note.user.name}</td>
                <td>{note.title}</td>
                <td style={{ whiteSpace: "pre-wrap" }}>{note.body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
