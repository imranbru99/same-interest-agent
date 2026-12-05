"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip, flag } from "@/lib/format";
import { getSessionUser, requirePermission } from "@/server/session";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function submitContact(formData: FormData) {
  const name = clip(formData.get("name"), 80);
  const email = clip(formData.get("email"), 120).toLowerCase();
  const subject = clip(formData.get("subject"), 140);
  const message = clip(formData.get("message"), 4000);
  if (name.length < 2) fail("/contact", "Enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("/contact", "Enter a valid email address.");
  if (subject.length < 3) fail("/contact", "Add a short subject.");
  if (message.length < 12) fail("/contact", "Write a note of at least a sentence.");

  const actor = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: actor?.id },
  });
  redirect("/contact?notice=" + encodeURIComponent("Saved on the board. No email was sent."));
}

export async function updateContact(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = clip(formData.get("id"), 80);
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) redirect("/admin/contacts");
  const handled = flag(formData.get("handled"));
  await prisma.contactMessage.update({ where: { id }, data: { handled } });
  await writeAudit(actor.id, "contact.update", "ContactMessage", id, handled ? "Marked handled." : "Marked open.");
  redirect(`/admin/contacts/${id}?notice=${encodeURIComponent("Contact note saved.")}`);
}
