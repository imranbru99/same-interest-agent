"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip } from "@/lib/format";
import { HELLO_SENTENCE, namesFromField } from "@/lib/words";
import { requireUser } from "@/server/session";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function fileHello(formData: FormData) {
  const actor = await requireUser();
  const namedPerson = clip(formData.get("namedPerson"), 80);
  const ticket = await prisma.interestTicket.findUnique({ where: { userId: actor.id } });
  if (!ticket) fail("/desk/hellos/new", "Pin an interest word before you file a hello.");
  if (ticket.fileStatus !== "filed") {
    fail("/desk/hellos/new", "Wait until SAME_WORD has filed names on your ticket.");
  }
  const allowed = namesFromField(ticket.namesFiled);
  if (!allowed.includes(namedPerson)) {
    fail("/desk/hellos/new", "Choose a name that SAME_WORD filed on your ticket.");
  }

  const hello = await prisma.helloRequest.create({
    data: {
      userId: actor.id,
      ticketId: ticket.id,
      namedPerson,
      sentence: HELLO_SENTENCE,
    },
  });
  await writeAudit(actor.id, "hello.file", "HelloRequest", hello.id, HELLO_SENTENCE);
  redirect(`/desk/hellos/${hello.id}?notice=${encodeURIComponent(HELLO_SENTENCE)}`);
}
