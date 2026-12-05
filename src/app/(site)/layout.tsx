import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand()]);
  return (
    <>
      <SiteHeader user={user} companyName={brand.companyName} />
      <main id="main" className="site-main">{children}</main>
      <SiteFooter companyName={brand.companyName} />
    </>
  );
}
