import { notFound } from "next/navigation";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { updateContact } from "@/server/contact-actions";
import { requirePermission } from "@/server/session";

export default async function ContactDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("messages.read");
  const { id } = await params;
  const query = await readNotes(searchParams);
  const note = await prisma.contactMessage.findUnique({ where: { id } });
  if (!note) notFound();
  return (
    <>
      <Intro kicker={note.email} title={note.subject} lede={note.name} />
      <Flash notice={query.notice} error={query.error} />
      <p style={{ whiteSpace: "pre-wrap" }}>{note.message}</p>
      <form action={updateContact}>
        <input type="hidden" name="id" value={note.id} />
        <label className="check">
          <input type="checkbox" name="handled" defaultChecked={note.handled} />
          Handled
        </label>
        <button className="btn" type="submit">Save</button>
      </form>
    </>
  );
}
