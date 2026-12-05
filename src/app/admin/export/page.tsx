import { Intro } from "@/components/ui";
import { requirePermission } from "@/server/session";

export default async function AdminExportPage() {
  await requirePermission("export.tickets");
  return (
    <>
      <Intro
        kicker="CSV"
        title="Every ticket"
        lede="Columns are date, word, and names. Names are the other members who typed that word."
      />
      <a className="btn" href="/api/tickets/export">Download CSV</a>
    </>
  );
}
