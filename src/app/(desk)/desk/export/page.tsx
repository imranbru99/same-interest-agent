import { Intro } from "@/components/ui";
import { requireUser } from "@/server/session";

export default async function DeskExportPage() {
  await requireUser();
  return (
    <>
      <Intro
        kicker="CSV"
        title="Your ticket as a sheet"
        lede="The file has three columns: date, word, and names. Names are display names. Email addresses are not included."
      />
      <a className="btn" href="/api/tickets/export">Download CSV</a>
    </>
  );
}
