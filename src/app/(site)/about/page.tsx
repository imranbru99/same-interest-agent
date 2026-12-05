import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About the board",
  description: "Same Interest is a club board that files names for a shared interest word and sends nothing.",
};

export default function AboutPage() {
  return (
    <div className="wrap prose">
      <p className="kicker">About</p>
      <h1>A board for a shared word.</h1>
      <p>
        Same Interest is a small club desk. Members pin one interest word on a mustard ticket. The green board behind the ticket
        is the whole product: a place to see who else typed that same word, as names only.
      </p>
      <p>
        The office runs a job called SAME_WORD. It compares the whole word and ignores case. If Nora types chess and Mira and Owen
        also typed chess, Nora&apos;s ticket lists Mira Sol and Owen Pike. A member who typed rowing is left off that ticket.
      </p>
      <p>
        A hello is not a conversation. The request stores the sentence &quot;Saved in this app. No message was sent.&quot; The board
        does not open a chat, does not send email, and does not ask where anyone is.
      </p>
      <p>
        Accounts are ADMIN, STAFF, and USER. Staff can run the queue and keep the journal. Staff cannot edit roles and cannot delete
        users. Those refusals live in the server actions.
      </p>
    </div>
  );
}
