import { DeskFrame } from "@/components/frames";
import { requireUser } from "@/server/session";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <DeskFrame user={user}>
      <main id="main">{children}</main>
    </DeskFrame>
  );
}
