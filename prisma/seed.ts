import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { drainDueJobs, enqueueSameWord } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { HELLO_SENTENCE, namesFromField } from "../src/lib/words";

const prisma = new PrismaClient();

function day(year: number, month: number, date: number) {
  return new Date(year, month - 1, date, 12, 0, 0, 0);
}

async function main() {
  await prisma.helloRequest.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.job.deleteMany();
  await prisma.interestTicket.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaSlip.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  await prisma.permission.createMany({
    data: PERMISSIONS.map((permission) => ({
      key: permission.key,
      name: permission.name,
      description: permission.description,
    })),
  });
  const permissions = await prisma.permission.findMany();
  const byKey = new Map(permissions.map((permission) => [permission.key, permission.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Same Interest board, including role edits, account deletion, and the wordEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Runs tickets, hellos, the journal, and SAME_WORD. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Pins one interest word, reads the names SAME_WORD files, and stores hello requests that send nothing.",
    },
  });

  const staffKeys = permissions
    .map((permission) => permission.key)
    .filter((key) => !STAFF_EXCLUDED.includes(key as (typeof STAFF_EXCLUDED)[number]));

  await prisma.rolePermission.createMany({
    data: [
      ...permissions.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
      ...staffKeys.map((key) => ({ roleId: staffRole.id, permissionId: byKey.get(key)! })),
      ...USER_PERMISSIONS.map((key) => ({ roleId: userRole.id, permissionId: byKey.get(key)! })),
    ],
  });

  const adminHash = await bcrypt.hash("Admin12345!", 10);
  const staffHash = await bcrypt.hash("Staff12345!", 10);
  const userHash = await bcrypt.hash("User12345!", 10);

  const admin = await prisma.user.create({
    data: { name: "Ida Marsh", email: "admin@sameinterest.test", passwordHash: adminHash, roleId: adminRole.id },
  });
  await prisma.user.create({
    data: { name: "Seth Quinn", email: "staff@sameinterest.test", passwordHash: staffHash, roleId: staffRole.id },
  });

  const members = [
    { name: "Nora Hale", email: "user@sameinterest.test", word: "chess", pinnedOn: day(2026, 11, 2) },
    { name: "Mira Sol", email: "mira.sol@sameinterest.test", word: "chess", pinnedOn: day(2026, 11, 4) },
    { name: "Owen Pike", email: "owen.pike@sameinterest.test", word: "chess", pinnedOn: day(2026, 11, 9) },
    { name: "Lena Brook", email: "lena.brook@sameinterest.test", word: "rowing", pinnedOn: day(2026, 11, 18) },
  ];

  for (const member of members) {
    const user = await prisma.user.create({
      data: {
        name: member.name,
        email: member.email,
        passwordHash: userHash,
        roleId: userRole.id,
        ticket: {
          create: {
            typedWord: member.word,
            normalizedWord: member.word,
            namesFiled: "",
            fileStatus: "pending",
            pinnedOn: member.pinnedOn,
          },
        },
      },
      include: { ticket: true },
    });
    if (!user.ticket) throw new Error(`Missing ticket for ${member.email}`);
    await enqueueSameWord(admin.id, user.ticket.id);
  }

  const summary = await drainDueJobs();
  if (summary.failed > 0) throw new Error("SAME_WORD failed during seed.");

  const tickets = await prisma.interestTicket.findMany({ include: { user: true } });
  const ticketFor = (email: string) => {
    const ticket = tickets.find((row) => row.user.email === email);
    if (!ticket) throw new Error(`Missing ticket for ${email}`);
    return ticket;
  };
  const nora = ticketFor("user@sameinterest.test");
  const mira = ticketFor("mira.sol@sameinterest.test");
  const owen = ticketFor("owen.pike@sameinterest.test");
  const lena = ticketFor("lena.brook@sameinterest.test");

  const expectNames = (ticket: typeof nora, names: string[]) => {
    const filed = namesFromField(ticket.namesFiled);
    const same = filed.length === names.length && names.every((name) => filed.includes(name));
    if (!same || ticket.fileStatus !== "filed") {
      throw new Error(`Expected ${names.join(", ")} on ${ticket.user.email}, got ${filed.join(", ")}`);
    }
    if (filed.includes("Lena Brook") && ticket.normalizedWord === "chess") {
      throw new Error("Lena Brook was listed on a chess ticket.");
    }
  };

  expectNames(nora, ["Mira Sol", "Owen Pike"]);
  expectNames(mira, ["Nora Hale", "Owen Pike"]);
  expectNames(owen, ["Mira Sol", "Nora Hale"]);
  expectNames(lena, []);
  if (lena.normalizedWord !== "rowing") throw new Error("Lena's word is not rowing.");
  for (const ticket of [nora, mira, owen]) {
    if (namesFromField(ticket.namesFiled).includes("Lena Brook")) {
      throw new Error("The rowing member is listed on a chess card.");
    }
  }

  const hello = await prisma.helloRequest.create({
    data: {
      userId: nora.userId,
      ticketId: nora.id,
      namedPerson: "Mira Sol",
      sentence: HELLO_SENTENCE,
    },
  });
  if (hello.sentence !== "Saved in this app. No message was sent.") {
    throw new Error("Hello sentence was not filed.");
  }

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Same Interest" },
      { key: "supportEmail", value: "desk@sameinterest.test" },
      { key: "wordEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "whole-word-on-the-green-board",
        title: "The whole word, and nothing beside it",
        excerpt: "SAME_WORD matches an interest only when the entire word is the same, ignoring case.",
        authorName: "Ida Marsh",
        published: true,
        publishedAt: day(2026, 10, 8),
        content: [
          "A mustard ticket holds one interest word. The job that files other members is called SAME_WORD. It lowercases the word and then asks whether another ticket carries that exact string.",
          "Chess matches Chess and CHESS. It does not match chessboard, and it does not match a second word typed in the same breath. The field refuses spaces, so a phrase never becomes a ticket.",
          "That rule is why a rowing member stays off a chess card. Rowing is a complete word of its own. Sharing a clubhouse, a season, or a friend does not move a name onto the wrong ticket.",
        ].join("\n\n"),
      },
      {
        slug: "names-and-nothing-else",
        title: "Names on the ticket, and nothing else",
        excerpt: "The filed list is display names. Email, chat, and location never land on the mustard card.",
        authorName: "Ida Marsh",
        published: true,
        publishedAt: day(2026, 10, 16),
        content: [
          "When three members type chess, each ticket lists the other two names. Nora Hale sees Mira Sol and Owen Pike. She does not see her own name, because the list is the other people who typed the word.",
          "The card does not copy an email address onto that list. The sign-in address stays on the account. A CSV download uses three columns only: date, word, and names.",
          "The board also refuses a location. There is no city field, no map, and no note about where the interest is practiced. The word is the whole introduction the board is willing to make, and even that is only a name.",
        ].join("\n\n"),
      },
      {
        slug: "a-hello-that-stays-on-the-ticket",
        title: "A hello that never leaves the app",
        excerpt: "Filing a hello stores one sentence: Saved in this app. No message was sent.",
        authorName: "Seth Quinn",
        published: true,
        publishedAt: day(2026, 10, 28),
        content: [
          "A hello is a record, not a delivery. The member picks a name that SAME_WORD already filed on their ticket. The app writes “Saved in this app. No message was sent.” and stops.",
          "There is no message box, no thread, and no outbox. The office can read the stored sentence. It cannot turn that row into mail. If you need to reach someone, you do that outside this board, with their consent.",
          "If no other member shares the word, the hello form stays closed. There is no name to choose, and the app will not invent one.",
        ].join("\n\n"),
      },
      {
        slug: "the-wordenabled-pin",
        title: "What wordEnabled changes",
        excerpt: "When the office flag is off, SAME_WORD leaves every filed name where it is.",
        authorName: "Ida Marsh",
        published: true,
        publishedAt: day(2026, 11, 20),
        content: [
          "wordEnabled is a board setting, not a personal one. Admins and staff can flip it from the office. Members can see whether it is on, and they can choose whether they want an in-app notice after a filing.",
          "When the flag is on, a due SAME_WORD job rewrites the name list for that ticket. When the flag is off, the same job finishes without writing. Pending tickets stay pending. Filed names stay as they were.",
          "Turning the flag off is how the office pauses matching without lifting tickets off the felt. Turning it back on does not send a message. It only allows the next job to file names again.",
        ].join("\n\n"),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Nora Hale",
        role: "Chess ticket",
        quote: "My card says Mira Sol and Owen Pike. It does not say where they play, and it did not write to them.",
        sortOrder: 1,
      },
      {
        name: "Lena Brook",
        role: "Rowing ticket",
        quote: "I typed rowing. I am not on the chess card, which is the whole point of a whole-word match.",
        sortOrder: 2,
      },
      {
        name: "Owen Pike",
        role: "Chess ticket",
        quote: "The hello I can file is a sentence that admits no message went out. That is calmer than a chat box.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Pin",
        price: "0",
        period: "member",
        description: "One mustard ticket, one interest word, and hello records that stay in the app.",
        features: "Type one word\nRead filed names\nDownload your CSV",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Table",
        price: "Desk",
        period: "staff",
        description: "The staff desk for tickets, the journal, and the SAME_WORD queue.",
        features: "Run due jobs\nEdit the journal\nNo role edits\nNo account deletion",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office",
        price: "Board",
        period: "admin",
        description: "The admin desk, including the wordEnabled flag and the account directory.",
        features: "Edit roles\nDelete accounts\nFlip wordEnabled",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaSlip.createMany({
    data: [
      { name: "Mustard pin", label: "mustard-pin", note: "Round pin at the top of every ticket. Not an uploaded file." },
      { name: "Felt board", label: "green-felt", note: "Dark green board behind the tickets. The daylight theme lightens the felt." },
      { name: "Name rule", label: "names-only", note: "Printed line under the word is a display name, never an email." },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "June Pell",
      email: "june.pell@sameinterest.test",
      subject: "A pottery word",
      message: "I would like to pin pottery beside chess and rowing. Please keep it to the one word, with names only.",
      handled: false,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.ready",
      entity: "InterestTicket",
      entityId: nora.id,
      detail: "Seeded chess for Nora Hale with Mira Sol and Owen Pike. Lena Brook stayed on rowing.",
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
