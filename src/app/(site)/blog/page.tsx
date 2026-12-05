import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on whole-word interest matching, names on a ticket, and hello requests that send nothing.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="wrap">
      <p className="kicker">Journal</p>
      <h1>Notes from the green board.</h1>
      <div className="grid-2">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
