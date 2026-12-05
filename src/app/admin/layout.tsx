import { AdminFrame } from "@/components/frames";
import { requireDesk } from "@/server/session";

export default async function OfficeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  return (
    <AdminFrame user={user}>
      <main id="main">{children}</main>
    </AdminFrame>
  );
}
