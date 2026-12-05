import Link from "next/link";
import { headers } from "next/headers";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

function current(path: string, href: string) {
  if (href === "/desk" || href === "/admin") return path === href ? "page" : undefined;
  return path === href || path.startsWith(`${href}/`) ? "page" : undefined;
}

export async function DeskFrame({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const path = (await headers()).get("x-pathname") || "";
  const links = [
    ["/desk", "Ticket"],
    ["/desk/ticket", "Pin a word"],
    ["/desk/hellos", "Hellos"],
    ["/desk/export", "CSV"],
    ["/desk/guide", "Guide"],
    ["/desk/notifications", "Notices"],
    ["/desk/profile", "Name"],
    ["/desk/settings", "Settings"],
  ];
  return (
    <div className="desk">
      <aside className="spine">
        <Link className="brand-lock" href="/">
          <span className="mark" aria-hidden="true">Si</span>
          <span>
            <strong>Same Interest</strong>
            <small>{user.name}</small>
          </span>
        </Link>
        <nav aria-label="Member desk">
          {links.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href)}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? <Link className="nav-link" href="/admin">Office</Link> : null}
        </nav>
        <div className="spine-foot">
          <ThemeToggle />
          <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="desk-main">{children}</div>
    </div>
  );
}

export async function AdminFrame({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const path = (await headers()).get("x-pathname") || "";
  const links = [
    ["/admin", "Overview"],
    ["/admin/tickets", "Tickets"],
    ["/admin/hellos", "Hellos"],
    ["/admin/jobs", "Jobs"],
    ["/admin/users", "Accounts"],
    ["/admin/roles", "Roles"],
    ["/admin/permissions", "Permissions"],
    ["/admin/blog", "Journal"],
    ["/admin/contacts", "Notes"],
    ["/admin/pricing", "Plans"],
    ["/admin/testimonials", "Quotes"],
    ["/admin/media", "Slips"],
    ["/admin/notifications", "Notices"],
    ["/admin/audit", "Audit"],
    ["/admin/export", "CSV"],
    ["/admin/settings", "Settings"],
  ];
  return (
    <div className="desk">
      <aside className="spine">
        <Link className="brand-lock" href="/">
          <span className="mark" aria-hidden="true">Si</span>
          <span>
            <strong>Office</strong>
            <small>{user.role}</small>
          </span>
        </Link>
        <nav aria-label="Office">
          {links.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href)}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/desk">Member desk</Link>
        </nav>
        <div className="spine-foot">
          <p>
            <strong>{user.name}</strong>
            <span className="muted">{user.email}</span>
          </p>
          <ThemeToggle />
          <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="desk-main">{children}</div>
    </div>
  );
}
