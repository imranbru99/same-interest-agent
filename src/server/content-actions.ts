"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clip, flag } from "@/lib/format";
import { requirePermission } from "@/server/session";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = clip(formData.get("id"), 80);
  const name = clip(formData.get("name"), 80);
  const role = clip(formData.get("role"), 80);
  const quote = clip(formData.get("quote"), 500);
  const sortOrder = Number(clip(formData.get("sortOrder"), 4) || "0");
  const published = flag(formData.get("published"));
  if (name.length < 2 || quote.length < 12) fail("/admin/testimonials", "Add a name and a full quote.");
  if (id) {
    await prisma.testimonial.update({
      where: { id },
      data: { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
    });
  } else {
    await prisma.testimonial.create({
      data: { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
    });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, `Saved a quote from ${name}.`);
  redirect("/admin/testimonials?notice=" + encodeURIComponent("Quote saved."));
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = clip(formData.get("id"), 80);
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  redirect("/admin/testimonials?notice=" + encodeURIComponent("Quote removed."));
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = clip(formData.get("id"), 80);
  const name = clip(formData.get("name"), 80);
  const price = clip(formData.get("price"), 40);
  const period = clip(formData.get("period"), 40);
  const description = clip(formData.get("description"), 280);
  const features = clip(formData.get("features"), 1000);
  const sortOrder = Number(clip(formData.get("sortOrder"), 4) || "0");
  const highlighted = flag(formData.get("highlighted"));
  if (name.length < 2 || description.length < 8) fail("/admin/pricing", "Name the plan and describe it.");
  const data = {
    name,
    price: price || "Ask",
    period: period || "board",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, `Saved the ${name} plan.`);
  redirect("/admin/pricing?notice=" + encodeURIComponent("Plan saved. There is still no checkout."));
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = clip(formData.get("id"), 80);
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a plan.");
  redirect("/admin/pricing?notice=" + encodeURIComponent("Plan removed."));
}

export async function saveSlip(formData: FormData) {
  const actor = await requirePermission("content.write");
  const name = clip(formData.get("name"), 80);
  const label = clip(formData.get("label"), 80);
  const note = clip(formData.get("note"), 400);
  if (name.length < 2 || label.length < 2) fail("/admin/media", "Name the slip and give it a board label.");
  const slip = await prisma.mediaSlip.create({ data: { name, label, note } });
  await writeAudit(actor.id, "slip.create", "MediaSlip", slip.id, `Registered ${name}.`);
  redirect("/admin/media?notice=" + encodeURIComponent("Slip registered. Nothing was uploaded."));
}

export async function deleteSlip(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = clip(formData.get("id"), 80);
  await prisma.mediaSlip.delete({ where: { id } });
  await writeAudit(actor.id, "slip.delete", "MediaSlip", id, "Removed a slip from the register.");
  redirect("/admin/media?notice=" + encodeURIComponent("Slip removed from the register."));
}
