"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip, localPath, parseDay, todayInput } from "@/lib/format";
import { enqueueSameWord } from "@/lib/jobs";
import { singleInterestWord } from "@/lib/words";
import { homeFor } from "@/server/session";

export async function login(formData: FormData) {
  const email = clip(formData.get("email"), 120).toLowerCase();
  const password = String(formData.get("password") || "");
  const next = localPath(String(formData.get("next") || ""), "");
  const fail = `/login?error=${encodeURIComponent("Those credentials did not match an active account.")}${
    next ? `&next=${encodeURIComponent(next)}` : ""
  }`;

  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !user.active) redirect(fail);
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) redirect(fail);
  if (user.role.name !== "ADMIN" && user.role.name !== "STAFF" && user.role.name !== "USER") redirect(fail);

  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.login", "User", user.id, `${user.email} signed in.`);
  redirect(next || homeFor(user.role.name));
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/login");
}

export async function register(formData: FormData) {
  const name = clip(formData.get("name"), 80);
  const email = clip(formData.get("email"), 120).toLowerCase();
  const password = String(formData.get("password") || "");
  const interest = singleInterestWord(clip(formData.get("interest"), 40));
  const pinnedOn = parseDay(clip(formData.get("pinnedOn"), 10)) ?? parseDay(todayInput());
  const back = "/register";

  if (name.length < 2) redirect(`${back}?error=${encodeURIComponent("Enter the name to print beside your word.")}`);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`${back}?error=${encodeURIComponent("Enter a valid email address.")}`);
  }
  if (password.length < 8) {
    redirect(`${back}?error=${encodeURIComponent("Use a password of at least 8 characters.")}`);
  }
  if (!interest || !pinnedOn) {
    redirect(`${back}?error=${encodeURIComponent("Type one interest word, using letters only.")}`);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect(`${back}?error=${encodeURIComponent("That email already has a ticket on this board.")}`);

  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) redirect(`${back}?error=${encodeURIComponent("The member role is not on this board yet.")}`);

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      roleId: role.id,
      ticket: {
        create: {
          typedWord: interest.typed,
          normalizedWord: interest.normalized,
          namesFiled: "",
          fileStatus: "pending",
          pinnedOn,
        },
      },
    },
    include: { ticket: true },
  });
  if (user.ticket) await enqueueSameWord(user.id, user.ticket.id);
  await writeAudit(user.id, "auth.register", "User", user.id, `${email} pinned ${interest.typed}.`);

  const token = await signSession({ sub: user.id, email: user.email, role: "USER" });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  redirect("/desk?notice=" + encodeURIComponent("Your ticket is pinned. SAME_WORD files other names when the queue runs."));
}
