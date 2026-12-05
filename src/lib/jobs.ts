import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { wordEnabled } from "@/lib/settings";
import { otherMemberNames } from "@/lib/words";

export const SAME_WORD = "SAME_WORD";

type SamePayload = { ticketId?: string };

function parsePayload(payload: string): SamePayload {
  try {
    const parsed = JSON.parse(payload) as SamePayload;
    return { ticketId: typeof parsed.ticketId === "string" ? parsed.ticketId : undefined };
  } catch {
    return {};
  }
}

export async function applySameWord(payload: string, actorId: string | null) {
  const parsed = parsePayload(payload);
  if (!parsed.ticketId) throw new Error("SAME_WORD needs a ticketId.");

  const ticket = await prisma.interestTicket.findUnique({
    where: { id: parsed.ticketId },
    include: { user: { select: { id: true, name: true, notifyOnFile: true } } },
  });
  if (!ticket) throw new Error("That interest ticket is no longer on the board.");

  const enabled = await wordEnabled();
  if (!enabled) {
    await writeAudit(
      actorId,
      "ticket.file.skip",
      "InterestTicket",
      ticket.id,
      `wordEnabled is off. Left the names for ${ticket.typedWord} unchanged.`,
    );
    return `Skipped ${ticket.typedWord} because wordEnabled is off. Filed names were left unchanged.`;
  }

  const roster = await prisma.interestTicket.findMany({
    select: {
      id: true,
      normalizedWord: true,
      user: { select: { name: true } },
    },
  });
  const namesFiled = otherMemberNames(
    ticket,
    roster.map((row) => ({ id: row.id, normalizedWord: row.normalizedWord, name: row.user.name })),
  );
  const changed = ticket.namesFiled !== namesFiled || ticket.fileStatus !== "filed";

  await prisma.interestTicket.update({
    where: { id: ticket.id },
    data: { namesFiled, fileStatus: "filed" },
  });

  if (changed && ticket.user.notifyOnFile) {
    const body = namesFiled
      ? namesFiled
      : `No other member typed ${ticket.typedWord}.`;
    await prisma.notification.create({
      data: {
        userId: ticket.userId,
        title: `Names filed for ${ticket.typedWord}`,
        body,
      },
    });
  }

  await writeAudit(
    actorId,
    "ticket.file",
    "InterestTicket",
    ticket.id,
    namesFiled
      ? `SAME_WORD filed names for ${ticket.typedWord}.`
      : `SAME_WORD filed ${ticket.typedWord} with no other names.`,
  );

  if (!namesFiled) return `Filed ${ticket.typedWord} with no other names.`;
  return `Filed names for ${ticket.typedWord}.`;
}

async function samePending(ticketId: string) {
  const pending = await prisma.job.findMany({
    where: { type: SAME_WORD, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => parsePayload(job.payload).ticketId === ticketId);
}

export async function enqueueSameWord(createdById: string | null, ticketId: string, runAt = new Date()) {
  if (await samePending(ticketId)) return null;
  return prisma.job.create({
    data: {
      type: SAME_WORD,
      payload: JSON.stringify({ ticketId }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== SAME_WORD) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applySameWord(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}

export async function drainDueJobs() {
  const totals = { processed: 0, completed: 0, failed: 0 };
  for (let round = 0; round < 10; round += 1) {
    const summary = await processDueJobs();
    totals.processed += summary.processed;
    totals.completed += summary.completed;
    totals.failed += summary.failed;
    if (summary.processed === 0) break;
  }
  return totals;
}
