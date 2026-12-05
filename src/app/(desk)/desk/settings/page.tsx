import { Flash, Intro } from "@/components/ui";
import { readNotes } from "@/lib/query";
import { updateDeskSettings } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export default async function DeskSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await readNotes(searchParams);
  return (
    <>
      <Intro
        kicker="Settings"
        title="Notices on this account"
        lede="wordEnabled is a board setting. Only the office can change it. This page controls your own notice."
      />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={updateDeskSettings}>
        <label className="check">
          <input type="checkbox" name="notifyOnFile" defaultChecked={user.notifyOnFile} />
          Leave an in-app notice when SAME_WORD files names on my ticket
        </label>
        <button className="btn" type="submit">Save</button>
      </form>
    </>
  );
}
