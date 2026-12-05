import { NextResponse } from "next/server";
import { ticketsToCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });

  const all = user.role !== "USER" && can(user, "export.tickets");
  const rows = await prisma.interestTicket.findMany({
    where: all ? {} : { userId: user.id },
    orderBy: { pinnedOn: "asc" },
    select: { pinnedOn: true, typedWord: true, namesFiled: true },
  });
  const body = ticketsToCsv(rows);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=same-interest-tickets.csv",
    },
  });
}
