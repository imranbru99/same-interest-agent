import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const links = [
  ["Board", "/board"],
  ["How it works", "/how-it-works"],
  ["Features", "/features"],
  ["Pricing", "/pricing"],
  ["Journal", "/blog"],
  ["FAQ", "/faq"],
  ["Contact", "/contact"],
];

export function SiteHeader({ user, companyName }: { user: SessionUser | null; companyName: string }) {
  return (
    <header className="site-bar">
      <div className="bar-row">
        <Link className="brand-lock" href="/">
          <span className="mark" aria-hidden="true">Si</span>
          <span>
            <strong>{companyName}</strong>
            <small>Mustard tickets</small>
          </span>
        </Link>
        <nav className="top-nav" aria-label="Public">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <>
              <Link className="btn" href={user.role === "USER" ? "/desk" : "/admin"}>Open desk</Link>
              <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" href="/login">Sign in</Link>
              <Link className="btn" href="/register">Pin a word</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ companyName }: { companyName: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        <div>
          <strong>{companyName}</strong>
          <p className="muted">A green board for one interest word. Names only. No message is sent.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/accessibility">Accessibility</Link>
          <Link href="/server-error">Server note</Link>
        </nav>
      </div>
    </footer>
  );
}
