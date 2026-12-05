import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Board features",
  description: "Interest tickets, SAME_WORD, hello records, CSV, journal, and a dark or light green board.",
};

const items = [
  ["Mustard ticket", "Each member has one ticket. The large type is the interest word they typed."],
  ["SAME_WORD", "The job files other members who typed the exact same word, case-insensitive."],
  ["wordEnabled", "An office flag. Off means the job does not rewrite names already on a ticket."],
  ["Hello record", "A stored sentence and a chosen name. No message leaves the app."],
  ["CSV", "Date, word, and names. The names column is display names separated by a bar."],
  ["Roles", "Admin, staff, and member. Staff are refused when they try to edit a role or delete a user."],
  ["Journal", "Real notes about whole-word matching, not filler copy."],
  ["Daylight and green", "A toggle keeps the mustard ticket and switches the board between daylight and dark green."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap">
      <p className="kicker">Features</p>
      <h1>What the board keeps.</h1>
      <div className="grid-2">
        {items.map(([title, body]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
