import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/ui";
import { readNotes } from "@/lib/query";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; next?: string }>;
}) {
  const query = await searchParams;
  const notes = await readNotes(Promise.resolve(query));
  const next = typeof query.next === "string" && query.next.startsWith("/") ? query.next : "";
  return (
    <div className="wrap">
      <p className="kicker">Sign in</p>
      <h1>Open your ticket.</h1>
      <Flash notice={notes.notice} error={notes.error} />
      <form className="fields" action={login}>
        <input type="hidden" name="next" value={next} />
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn" type="submit">Sign in</button>
      </form>
      <p>New to the board? <Link href="/register">Pin a word</Link>.</p>
    </div>
  );
}
