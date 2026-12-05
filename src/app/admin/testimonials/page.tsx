import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("content.write");
  const query = await readNotes(searchParams);
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <Intro kicker="Quotes" title="Lines from the board" />
      <Flash notice={query.notice} error={query.error} />
      {quotes.map((quote) => (
        <form className="fields card" key={quote.id} action={saveTestimonial} style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={quote.id} />
          <label>Name<input name="name" defaultValue={quote.name} required /></label>
          <label>Role<input name="role" defaultValue={quote.role} /></label>
          <label>Quote<textarea name="quote" defaultValue={quote.quote} required /></label>
          <label>Order<input name="sortOrder" type="number" defaultValue={quote.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="published" defaultChecked={quote.published} /> Published</label>
          <button className="btn" type="submit">Save quote</button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`delete-${quote.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn btn-ghost" type="submit">Remove {quote.name}</button>
        </form>
      ))}
      <h2>Add a quote</h2>
      <form className="fields" action={saveTestimonial}>
        <label>Name<input name="name" required /></label>
        <label>Role<input name="role" /></label>
        <label>Quote<textarea name="quote" required /></label>
        <label>Order<input name="sortOrder" type="number" defaultValue={quotes.length + 1} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked /> Published</label>
        <button className="btn" type="submit">Add quote</button>
      </form>
    </>
  );
}
