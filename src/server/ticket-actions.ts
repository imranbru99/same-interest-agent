"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip, parseDay, todayInput } from "@/lib/format";
import { enqueueSameWord } from "@/lib/jobs";
import { singleInterestWord } from "@/lib/words";
import { requirePermission, requireUser } from "@/server/session";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function saveOwnTicket(formData: FormData) {
  const actor = await requireUser();
  const interest = singleInterestWord(clip(formData.get("interest"), 40));
  const pinnedOn = parseDay(clip(formData.get("pinnedOn"), 10));
  if (!interest) fail("/desk/ticket", "Type one interest word, using letters only.");
  if (!pinnedOn) fail("/desk/ticket", "Choose the day you pinned the word.");

  const existing = await prisma.interestTicket.findUnique({ where: { userId: actor.id } });
  const wordChanged = !existing || existing.normalizedWord !== interest.normalized;
  const ticket = existing
    ? await prisma.interestTicket.update({
        where: { id: existing.id },
        data: wordChanged
          ? {
              typedWord: interest.typed,
              normalizedWord: interest.normalized,
              namesFiled: "",
              fileStatus: "pending",
              pinnedOn,
            }
          : { typedWord: interest.typed, pinnedOn },
      })
    : await prisma.interestTicket.create({
        data: {
          userId: actor.id,
          typedWord: interest.typed,
          normalizedWord: interest.normalized,
          namesFiled: "",
          fileStatus: "pending",
          pinnedOn,
        },
      });

  if (wordChanged) await enqueueSameWord(actor.id, ticket.id);
  await writeAudit(
    actor.id,
    existing ? "ticket.update" : "ticket.create",
    "InterestTicket",
    ticket.id,
    `Pinned ${interest.typed}.`,
  );
  redirect(
    "/desk?notice=" +
      encodeURIComponent(
        wordChanged
          ? "Word pinned. SAME_WORD will file other names when the queue runs."
          : "Ticket date saved. The word did not change, so names were left as filed.",
      ),
  );
}

export async function saveMemberTicket(formData: FormData) {
  const actor = await requirePermission("tickets.write.all");
  const userId = clip(formData.get("userId"), 80);
  const interest = singleInterestWord(clip(formData.get("interest"), 40));
  const pinnedOn = parseDay(clip(formData.get("pinnedOn"), 10)) ?? parseDay(todayInput());
  const back = clip(formData.get("back"), 120) || "/admin/tickets/new";
  if (!interest || !pinnedOn) fail(back, "Type one interest word, using letters only, and a pin date.");

  const member = await prisma.user.findUnique({ where: { id: userId }, include: { ticket: true } });
  if (!member || member.roleId.length === 0) fail(back, "Choose a member who has an account.");

  const existing = member.ticket;
  const wordChanged = !existing || existing.normalizedWord !== interest.normalized;
  const ticket = existing
    ? await prisma.interestTicket.update({
        where: { id: existing.id },
        data: wordChanged
          ? {
              typedWord: interest.typed,
              normalizedWord: interest.normalized,
              namesFiled: "",
              fileStatus: "pending",
              pinnedOn,
            }
          : { typedWord: interest.typed, pinnedOn },
      })
    : await prisma.interestTicket.create({
        data: {
          userId: member.id,
          typedWord: interest.typed,
          normalizedWord: interest.normalized,
          namesFiled: "",
          fileStatus: "pending",
          pinnedOn,
        },
      });

  if (wordChanged) await enqueueSameWord(actor.id, ticket.id);
  await writeAudit(actor.id, "ticket.office", "InterestTicket", ticket.id, `Office pinned ${interest.typed} for ${member.name}.`);
  redirect(`/admin/tickets/${ticket.id}?notice=${encodeURIComponent("Ticket saved. Queue SAME_WORD to file names.")}`);
}

export async function deleteTicket(formData: FormData) {
  const actor = await requirePermission("tickets.write.all");
  const id = clip(formData.get("id"), 80);
  if (formData.get("confirm") !== "yes") fail(`/admin/tickets/${id}`, "Confirm that you want to lift this ticket.");
  const existing = await prisma.interestTicket.findUnique({ where: { id }, include: { user: true } });
  if (!existing) redirect("/admin/tickets");
  await prisma.interestTicket.delete({ where: { id } });
  await writeAudit(actor.id, "ticket.delete", "InterestTicket", id, `Lifted the ${existing.typedWord} ticket for ${existing.user.name}.`);
  redirect("/admin/tickets?notice=" + encodeURIComponent("Ticket lifted from the board."));
}

export async function queueTicket(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const id = clip(formData.get("id"), 80);
  const ticket = await prisma.interestTicket.findUnique({ where: { id } });
  if (!ticket) redirect("/admin/tickets");
  const job = await enqueueSameWord(actor.id, ticket.id);
  await writeAudit(actor.id, "ticket.queue", "InterestTicket", id, `Queued SAME_WORD for ${ticket.typedWord}.`);
  redirect(
    `/admin/tickets/${id}?notice=${encodeURIComponent(job ? "SAME_WORD queued." : "A SAME_WORD job is already waiting for this ticket.")}`,
  );
}
