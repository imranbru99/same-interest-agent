# Same Interest

Same Interest is a green board of mustard tickets. A member types one interest word. The `SAME_WORD` job files the names of the other members who typed that exact word. Matching is the whole word and it ignores case. The ticket shows names only.

A hello request stores this sentence and sends nothing: Saved in this app. No message was sent.

There is no email delivery, no chat, and no location. The office flag is `wordEnabled`. When it is off, `SAME_WORD` leaves filed names unchanged.

The palette is a mustard ticket on a dark green board, with a daylight theme beside it.

Website: https://imrandev.bd

## Features

- **Mustard ticket.** Each member has one ticket. The large type is the interest word they typed.
- **SAME_WORD.** The job files other members who typed the exact same word, case-insensitive.
- **wordEnabled.** An office flag. Off means the job does not rewrite names already on a ticket.
- **Hello record.** A stored sentence and a chosen name. No message leaves the app.
- **CSV.** Date, word, and names. The names column is display names separated by a bar.
- **Roles.** Admin, staff, and member. Staff are refused when they try to edit a role or delete a user.
- **Journal.** Real notes about whole-word matching, not filler copy.
- **Daylight and green.** A toggle keeps the mustard ticket and switches the board between daylight and dark green.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma, SQLite at `prisma/dev.db`, bcryptjs, and jose HS256 session cookies. Accounts use ADMIN, STAFF, and USER. Background work is a `Job` row of type `SAME_WORD`. There is no Redis, email delivery, checkout, upload, or live model.

Staff can work the office, the tickets, and the job queue. Staff cannot edit roles and cannot delete users. Those refusals are in the server actions.

## Setup

```bash
npm install
npx prisma migrate deploy
npx prisma db seed
npm run build
```

Copy `.env.example` to `.env` if you are starting from the example file. `JWT_SECRET` must be at least 32 characters.

Run due jobs from the office button or with:

```bash
npm run jobs
```

## Sign in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@sameinterest.test | Admin12345! |
| Staff | staff@sameinterest.test | Staff12345! |
| User | user@sameinterest.test | User12345! |

Nora Hale (`user@sameinterest.test`) pinned chess. Mira Sol (`mira.sol@sameinterest.test`) and Owen Pike (`owen.pike@sameinterest.test`) also pinned chess, and both use `User12345!`. Lena Brook (`lena.brook@sameinterest.test`) pinned rowing with the same member password and is not listed on the chess card.

Nora's hello names Mira Sol and stores: Saved in this app. No message was sent.

The CSV columns are date, word, and names.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
