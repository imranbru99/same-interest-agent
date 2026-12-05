"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip } from "@/lib/format";
import { requireUser } from "@/server/session";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function updateProfile(formData: FormData) {
  const actor = await requireUser();
  const name = clip(formData.get("name"), 80);
  if (name.length < 2) fail("/desk/profile", "Enter the name that should appear on a shared ticket.");
  await prisma.user.update({ where: { id: actor.id }, data: { name } });
  await writeAudit(actor.id, "profile.update", "User", actor.id, `Updated the display name for ${actor.email}.`);
  redirect("/desk/profile?notice=" + encodeURIComponent("Name saved. SAME_WORD uses this name on other members' tickets."));
}

export async function updatePassword(formData: FormData) {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8) fail("/desk/profile", "Use a new password of at least 8 characters.");
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) redirect("/login");
  const match = await bcrypt.compare(current, user.passwordHash);
  if (!match) fail("/desk/profile", "The current password did not match.");
  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  await writeAudit(actor.id, "profile.password", "User", actor.id, "Changed the account password.");
  redirect("/desk/profile?notice=" + encodeURIComponent("Password updated."));
}

export async function updateDeskSettings(formData: FormData) {
  const actor = await requireUser();
  const notifyOnFile = formData.get("notifyOnFile") === "on";
  await prisma.user.update({ where: { id: actor.id }, data: { notifyOnFile } });
  await writeAudit(actor.id, "profile.notify", "User", actor.id, `Notices on filing are ${notifyOnFile ? "on" : "off"}.`);
  redirect("/desk/settings?notice=" + encodeURIComponent("Desk settings saved."));
}

export async function markNotificationRead(formData: FormData) {
  const actor = await requireUser();
  const id = clip(formData.get("id"), 80);
  await prisma.notification.updateMany({ where: { id, userId: actor.id }, data: { read: true } });
  redirect("/desk/notifications");
}

export async function markAllNotificationsRead() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  redirect("/desk/notifications?notice=" + encodeURIComponent("Notices marked read."));
}
