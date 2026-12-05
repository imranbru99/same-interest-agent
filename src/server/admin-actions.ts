"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip, flag, slugify } from "@/lib/format";
import { drainDueJobs, enqueueSameWord } from "@/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED } from "@/lib/permissions";
import { saveSetting } from "@/lib/settings";
import type { SessionUser } from "@/lib/types";
import { requireDesk, requirePermission } from "@/server/session";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function refuseStaff(actor: SessionUser, message: string, back: string): void {
  if (actor.role === "STAFF") fail(back, message);
  if (actor.role !== "ADMIN") redirect("/forbidden");
}

export async function runJobsNow() {
  const actor = await requirePermission("jobs.process");
  const summary = await drainDueJobs();
  await writeAudit(
    actor.id,
    "jobs.run",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  redirect(
    `/admin/jobs?notice=${encodeURIComponent(
      `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
    )}`,
  );
}

export async function queueOpenTickets() {
  const actor = await requirePermission("jobs.process");
  const pending = await prisma.interestTicket.findMany({
    where: { fileStatus: "pending" },
    select: { id: true },
  });
  let queued = 0;
  for (const ticket of pending) {
    const job = await enqueueSameWord(actor.id, ticket.id);
    if (job) queued += 1;
  }
  await writeAudit(actor.id, "jobs.queue", "Job", null, `Queued ${queued} SAME_WORD jobs.`);
  redirect(`/admin/jobs?notice=${encodeURIComponent(`Queued ${queued} SAME_WORD jobs.`)}`);
}

export async function createUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = clip(formData.get("name"), 80);
  const email = clip(formData.get("email"), 120).toLowerCase();
  const password = String(formData.get("password") || "");
  const requestedRole = clip(formData.get("roleId"), 80);
  if (name.length < 2) fail("/admin/users/new", "Enter a display name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("/admin/users/new", "Enter a valid email address.");
  if (password.length < 8) fail("/admin/users/new", "Use a password of at least 8 characters.");

  const roles = await prisma.role.findMany();
  const userRole = roles.find((role) => role.name === "USER");
  if (!userRole) fail("/admin/users/new", "The member role is missing.");

  let roleId = requestedRole || userRole.id;
  if (actor.role === "STAFF") {
    if (requestedRole && requestedRole !== userRole.id) {
      fail("/admin/users/new", "Staff cannot edit roles.");
    }
    roleId = userRole.id;
  } else if (actor.role !== "ADMIN") {
    redirect("/forbidden");
  }
  if (!roles.some((role) => role.id === roleId)) fail("/admin/users/new", "Choose a role that exists.");

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        roleId,
        active: true,
      },
    });
    await writeAudit(actor.id, "user.create", "User", user.id, `Created ${email}.`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      fail("/admin/users/new", "That email already has an account.");
    }
    throw error;
  }
  redirect("/admin/users?notice=" + encodeURIComponent("Account created."));
}

export async function updateUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = clip(formData.get("id"), 80);
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");
  const name = clip(formData.get("name"), 80);
  const active = flag(formData.get("active"));
  const requestedRole = clip(formData.get("roleId"), 80);
  if (name.length < 2) fail(`/admin/users/${id}`, "Enter a display name.");
  if (existing.id === actor.id && !active) fail(`/admin/users/${id}`, "You cannot deactivate your own account.");

  if (requestedRole && requestedRole !== existing.roleId) {
    refuseStaff(actor, "Staff cannot edit roles.", `/admin/users/${id}`);
  }

  let roleId = existing.roleId;
  if (actor.role === "ADMIN" && requestedRole) {
    const role = await prisma.role.findUnique({ where: { id: requestedRole } });
    if (!role) fail(`/admin/users/${id}`, "Choose a role that exists.");
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const admins = await prisma.user.count({
        where: { role: { name: "ADMIN" }, active: true, id: { not: existing.id } },
      });
      if (admins < 1) fail(`/admin/users/${id}`, "Keep at least one active admin.");
    }
    roleId = role.id;
  }

  await prisma.user.update({ where: { id }, data: { name, active, roleId } });
  await writeAudit(actor.id, "user.update", "User", id, `Updated ${existing.email}.`);
  redirect(`/admin/users/${id}?notice=${encodeURIComponent("Account saved.")}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePermission("users.read");
  const id = clip(formData.get("id"), 80);
  refuseStaff(actor, "Staff cannot delete users.", `/admin/users/${id}`);
  if (formData.get("confirm") !== "yes") fail(`/admin/users/${id}`, "Confirm that you want to delete this account.");
  if (id === actor.id) fail(`/admin/users/${id}`, "You cannot delete your own account.");

  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");
  if (existing.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" } } });
    if (admins <= 1) fail(`/admin/users/${id}`, "Keep at least one admin account.");
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${existing.email}.`);
  redirect("/admin/users?notice=" + encodeURIComponent("Account deleted."));
}

export async function updateRole(formData: FormData) {
  const actor = await requireDesk();
  const id = clip(formData.get("id"), 80);
  refuseStaff(actor, "Staff cannot edit roles.", `/admin/roles/${id}`);

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  const description = clip(formData.get("description"), 400);
  if (description.length < 8) fail(`/admin/roles/${id}`, "Describe what this role is for.");

  const allowed = new Set<string>(PERMISSIONS.map((item) => item.key));
  const keys = new Set(
    formData
      .getAll("permission")
      .map((value) => String(value))
      .filter((key) => allowed.has(key)),
  );
  const blocked = new Set<string>(STAFF_EXCLUDED);
  if (role.name === "STAFF" && [...keys].some((key) => blocked.has(key))) {
    fail(`/admin/roles/${id}`, "Staff cannot hold user deletes or role edits.");
  }
  if (role.name === "ADMIN") {
    keys.add("users.delete");
    keys.add("roles.write");
  }
  if (role.name === "USER") {
    for (const key of STAFF_EXCLUDED) keys.delete(key);
    for (const key of ["tickets.read.all", "tickets.write.all", "hellos.read.all", "users.write", "jobs.process", "settings.write"]) {
      keys.delete(key);
    }
  }

  const permissions = await prisma.permission.findMany({ where: { key: { in: [...keys] } } });
  await prisma.role.update({ where: { id }, data: { description } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  await prisma.rolePermission.createMany({
    data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
  });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name}.`);
  redirect(`/admin/roles/${id}?notice=${encodeURIComponent("Role saved.")}`);
}

export async function saveOfficeSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = clip(formData.get("companyName"), 80) || "Same Interest";
  const supportEmail = clip(formData.get("supportEmail"), 120).toLowerCase();
  const wordFlag = formData.get("wordEnabled") === "true" ? "true" : "false";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)) {
    fail("/admin/settings", "Enter a valid support email.");
  }
  await saveSetting("companyName", companyName);
  await saveSetting("supportEmail", supportEmail);
  await saveSetting("wordEnabled", wordFlag);
  await writeAudit(actor.id, "settings.office", "Setting", null, `wordEnabled is ${wordFlag}.`);
  redirect("/admin/settings?notice=" + encodeURIComponent("Board settings saved."));
}

export async function saveBlog(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = clip(formData.get("id"), 80);
  const title = clip(formData.get("title"), 140);
  const excerpt = clip(formData.get("excerpt"), 280);
  const content = clip(formData.get("content"), 20000);
  const authorName = clip(formData.get("authorName"), 80) || "Same Interest desk";
  const published = flag(formData.get("published"));
  if (title.length < 4 || excerpt.length < 12 || content.length < 40) {
    fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "Add a title, an excerpt, and a full note.");
  }
  let slug = slugify(clip(formData.get("slug"), 80) || title);
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) redirect("/admin/blog");
    const clash = await prisma.blogPost.findFirst({ where: { slug, id: { not: id } } });
    if (clash) slug = `${slug}-${id.slice(-4)}`;
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, published, slug },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${title}.`);
    redirect(`/admin/blog/${id}?notice=${encodeURIComponent("Journal note saved.")}`);
  }
  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  const post = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", post.id, `Created ${title}.`);
  redirect(`/admin/blog/${post.id}?notice=${encodeURIComponent("Journal note created.")}`);
}

export async function deleteBlog(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = clip(formData.get("id"), 80);
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Removed ${existing.title}.`);
  redirect("/admin/blog?notice=" + encodeURIComponent("Journal note removed."));
}
