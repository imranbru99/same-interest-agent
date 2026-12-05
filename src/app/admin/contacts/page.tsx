import Link from "next/link";
import { Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const notes = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <Intro kicker="Notes" title="Contact notes" lede="Saved in the app. No email was sent." />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>From</th><th>Subject</th><th>Handled</th></tr></thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td><Link href={`/admin/contacts/${note.id}`}>{formatWhen(note.createdAt)}</Link></td>
                <td>{note.name}</td>
                <td>{note.subject}</td>
                <td>{note.handled ? "Yes" : "Open"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
