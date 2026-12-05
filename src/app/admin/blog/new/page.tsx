import { Flash, Intro } from "@/components/ui";
import { readNotes } from "@/lib/query";
import { saveBlog } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await requirePermission("blog.write");
  const query = await readNotes(searchParams);
  return (
    <>
      <Intro kicker="Journal" title="New note" />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={saveBlog}>
        <label>Title<input name="title" required /></label>
        <label>Slug<input name="slug" placeholder="optional" /></label>
        <label>Excerpt<textarea name="excerpt" required /></label>
        <label>Note<textarea name="content" required /></label>
        <label>Author<input name="authorName" defaultValue={actor.name} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked /> Published</label>
        <button className="btn" type="submit">Save note</button>
      </form>
    </>
  );
}
