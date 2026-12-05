import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Same Interest stores: a display name, an interest word, filed names, and hello records.",
};

export default function PrivacyPage() {
  return (
    <div className="wrap prose">
      <p className="kicker">Privacy</p>
      <h1>What stays on the ticket.</h1>
      <p>An account stores an email for sign-in, a password hash, a display name, and whether you want an in-app notice when names are filed.</p>
      <p>An interest ticket stores the word you typed, the day you pinned it, and the display names SAME_WORD filed. Those names are other members&apos; names. Their email addresses are not copied onto the ticket.</p>
      <p>A hello request stores the name you picked and the sentence &quot;Saved in this app. No message was sent.&quot; There is no message body and no chat transcript.</p>
      <p>The board does not ask for a city, an address, or a map pin. Contact notes from the public form stay in the office desk and are not emailed.</p>
      <p>The session is an httpOnly JWT signed with HS256. It lasts seven days. Signing out deletes the cookie.</p>
    </div>
  );
}
