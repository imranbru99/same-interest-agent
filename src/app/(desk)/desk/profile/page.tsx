import { Flash, Intro } from "@/components/ui";
import { readNotes } from "@/lib/query";
import { updatePassword, updateProfile } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  return (
    <>
      <Intro kicker="Name" title="The name on other tickets" lede="SAME_WORD prints this display name. It does not print your email." />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={updateProfile}>
        <label>Display name<input name="name" required defaultValue={user.name} minLength={2} maxLength={80} /></label>
        <p className="muted">Sign-in email: {user.email}</p>
        <button className="btn" type="submit">Save name</button>
      </form>
      <h2>Password</h2>
      <form className="fields" action={updatePassword}>
        <label>Current password<input name="current" type="password" required autoComplete="current-password" /></label>
        <label>New password<input name="next" type="password" required minLength={8} autoComplete="new-password" /></label>
        <button className="btn" type="submit">Update password</button>
      </form>
    </>
  );
}
