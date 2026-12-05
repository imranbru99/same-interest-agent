import Link from "next/link";
import { Flash, Intro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readNotes } from "@/lib/query";
import { requirePermission } from "@/server/session";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("blog.write");
  const query = await readNotes(searchParams);
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <Intro kicker="Journal" title="Board notes" />
      <Flash notice={query.notice} error={query.error} />
      <p><Link className="btn" href="/admin/blog/new">New note</Link></p>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Title</th><th>Slug</th><th>Published</th></tr></thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                <td>{post.slug}</td>
                <td>{post.published ? "Yes" : "Draft"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
