import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/ui";
import { todayInput } from "@/lib/format";
import { readNotes } from "@/lib/query";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Pin a word",
  description: "Create a member account and type one interest word.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await readNotes(searchParams);
  return (
    <div className="wrap">
      <p className="kicker">Join</p>
      <h1>Pin one interest word.</h1>
      <p className="lede">Use letters only. SAME_WORD will later file the names of other members who typed that same word.</p>
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={register}>
        <label>Display name<input name="name" required minLength={2} maxLength={80} /></label>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
        <label>Interest word<input name="interest" required pattern="[A-Za-z]{2,32}" placeholder="chess" /></label>
        <label>Pin date<input name="pinnedOn" type="date" required defaultValue={todayInput()} /></label>
        <button className="btn" type="submit">Create the ticket</button>
      </form>
      <p>Already pinned? <Link href="/login">Sign in</Link>.</p>
    </div>
  );
}
