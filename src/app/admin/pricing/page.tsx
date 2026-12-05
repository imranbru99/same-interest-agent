import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { deletePlan, savePlan } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("content.write");
  const query = await readNotes(searchParams);
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <Intro kicker="Plans" title="Labels, not checkout" lede="Editing a price does not open a payment form." />
      <Flash notice={query.notice} error={query.error} />
      {plans.map((plan) => (
        <form className="fields card" key={plan.id} action={savePlan} style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={plan.id} />
          <label>Name<input name="name" defaultValue={plan.name} required /></label>
          <label>Price<input name="price" defaultValue={plan.price} /></label>
          <label>Period<input name="period" defaultValue={plan.period} /></label>
          <label>Description<textarea name="description" defaultValue={plan.description} required /></label>
          <label>Features, one per line<textarea name="features" defaultValue={plan.features} /></label>
          <label>Order<input name="sortOrder" type="number" defaultValue={plan.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} /> Highlight</label>
          <button className="btn" type="submit">Save plan</button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`delete-${plan.id}`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-ghost" type="submit">Remove {plan.name}</button>
        </form>
      ))}
    </>
  );
}
