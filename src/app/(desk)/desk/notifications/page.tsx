import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { markAllNotificationsRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <Intro kicker="Notices" title="In-app notes" lede="These stay in the app. They are not email." />
      <Flash notice={query.notice} error={query.error} />
      {notes.some((note) => !note.read) ? (
        <form action={markAllNotificationsRead}><button className="btn btn-ghost" type="submit">Mark all read</button></form>
      ) : null}
      {notes.length === 0 ? <p className="empty">No notices yet.</p> : null}
      <div className="grid-2">
        {notes.map((note) => (
          <article className="card" key={note.id}>
            <p className="kicker">{formatWhen(note.createdAt)} · {note.read ? "Read" : "New"}</p>
            <h2>{note.title}</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{note.body}</p>
            {!note.read ? (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <button className="btn btn-ghost" type="submit">Mark read</button>
              </form>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}
