import { notFound } from "next/navigation";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { deleteBlog, saveBlog } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await readNotes(searchParams);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <Intro kicker="Journal" title={post.title} />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={saveBlog}>
        <input type="hidden" name="id" value={post.id} />
        <label>Title<input name="title" required defaultValue={post.title} /></label>
        <label>Slug<input name="slug" defaultValue={post.slug} /></label>
        <label>Excerpt<textarea name="excerpt" required defaultValue={post.excerpt} /></label>
        <label>Note<textarea name="content" required defaultValue={post.content} /></label>
        <label>Author<input name="authorName" defaultValue={post.authorName} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked={post.published} /> Published</label>
        <button className="btn" type="submit">Save note</button>
      </form>
      <form action={deleteBlog}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-danger" type="submit">Remove note</button>
      </form>
    </>
  );
}
