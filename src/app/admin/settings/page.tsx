import { Flash, Intro } from "@/components/ui";
import { readNotes } from "@/lib/query";
import { publicBrand, wordEnabled } from "@/lib/settings";
import { saveOfficeSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("settings.write");
  const query = await readNotes(searchParams);
  const [brand, enabled] = await Promise.all([publicBrand(), wordEnabled()]);
  return (
    <>
      <Intro
        kicker="Settings"
        title="Board flag"
        lede="wordEnabled controls whether SAME_WORD stores names. Turning it off does not delete names already filed."
      />
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={saveOfficeSettings}>
        <label>Board name<input name="companyName" defaultValue={brand.companyName} required /></label>
        <label>Office label<input name="supportEmail" type="email" defaultValue={brand.supportEmail} required /></label>
        <label className="check">
          <input type="checkbox" name="wordEnabled" value="true" defaultChecked={enabled} />
          wordEnabled
        </label>
        <button className="btn" type="submit">Save settings</button>
      </form>
    </>
  );
}
