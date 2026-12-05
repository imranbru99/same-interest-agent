import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const ticket = Fraunces({
  subsets: ["latin"],
  variable: "--font-ticket",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Same Interest";
  const description =
    "Same Interest pins a mustard ticket for one interest word on a green board. SAME_WORD files the names of other members who typed that exact word. A hello request stays in the app and sends no message.";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
  } catch {
    company = "Same Interest";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · Mustard tickets`, template: `%s · ${company}` },
    description,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description },
    twitter: { card: "summary", title: company, description },
  };
}

const themeBoot = `(function(){try{var k="same-interest-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="dark";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${ticket.variable} ${body.variable}`} data-theme="dark" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
