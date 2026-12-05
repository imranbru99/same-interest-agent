import type { SessionUser } from "@/lib/types";

export const PERMISSIONS = [
  {
    key: "tickets.read.own",
    name: "Read own ticket",
    description: "View the interest word on the signed-in member's mustard ticket.",
  },
  {
    key: "tickets.write.own",
    name: "Edit own ticket",
    description: "Type or replace the one interest word on the signed-in member's ticket.",
  },
  {
    key: "tickets.read.all",
    name: "Read every ticket",
    description: "View every interest word pinned on this board.",
  },
  {
    key: "tickets.write.all",
    name: "Edit every ticket",
    description: "Pin or replace an interest word for any member.",
  },
  {
    key: "hellos.read.own",
    name: "Read own hellos",
    description: "View hello requests the signed-in member filed.",
  },
  {
    key: "hellos.write.own",
    name: "File own hellos",
    description: "Store a hello request that sends no message.",
  },
  {
    key: "hellos.read.all",
    name: "Read every hello",
    description: "View hello requests filed on this board.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the member directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update display names.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its ticket. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the SAME_WORD queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due SAME_WORD jobs and queue a ticket.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change board settings, including the wordEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit plans, quotes, and the slip register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.tickets",
    name: "Export every ticket",
    description: "Download a CSV of every ticket with date, word, and names.",
  },
  {
    key: "messages.read",
    name: "Read contact notes",
    description: "View notes saved from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = [
  "tickets.read.own",
  "tickets.write.own",
  "hellos.read.own",
  "hellos.write.own",
];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function canWriteOwnTicket(user: SessionUser) {
  return can(user, "tickets.write.own") || can(user, "tickets.write.all");
}
