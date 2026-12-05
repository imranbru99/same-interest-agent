import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const paths = [
    "",
    "/about",
    "/features",
    "/how-it-works",
    "/board",
    "/pricing",
    "/faq",
    "/blog",
    "/contact",
    "/privacy",
    "/terms",
    "/accessibility",
    "/disclaimer",
    "/login",
    "/register",
    "/server-error",
  ];
  const entries: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));
  try {
    const [posts, words] = await Promise.all([
      prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
      prisma.interestTicket.findMany({ select: { normalizedWord: true }, distinct: ["normalizedWord"] }),
    ]);
    for (const post of posts) {
      entries.push({
        url: `${base}/blog/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
    for (const word of words) {
      entries.push({ url: `${base}/board/${word.normalizedWord}`, changeFrequency: "weekly", priority: 0.4 });
    }
  } catch {
    return entries;
  }
  return entries;
}
