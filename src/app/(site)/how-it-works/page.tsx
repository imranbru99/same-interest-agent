import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "How SAME_WORD files names",
  description: "Type one interest word. SAME_WORD files other members' names when wordEnabled is on.",
};

export default async function HowPage() {
  const brand = await publicBrand();
  return (
    <div className="wrap prose">
      <p className="kicker">How it works</p>
      <h1>From a typed word to a list of names.</h1>
      <p>wordEnabled is {brand.wordEnabled ? "on" : "off"} on this board.</p>
      <h2>1. Pin one word</h2>
      <p>The word is letters only, from 2 to 32 characters. Chess, rowing, and pottery are words. &quot;Chess club&quot; is two words and is refused.</p>
      <h2>2. Queue SAME_WORD</h2>
      <p>
        Saving the word creates a pending job. The office button, or <code>npm run jobs</code>, runs jobs whose time has arrived.
        When wordEnabled is on, the job writes the names of other members with the same normalized word. When the flag is off, the job finishes and leaves the stored names as they were.
      </p>
      <h2>3. Read names, not addresses</h2>
      <p>The ticket shows display names. It does not show email, and it does not show a place. Your own name is left off your own ticket, because the list is the other members.</p>
      <h2>4. File a hello if you want a record</h2>
      <p>
        You may pick a name that is already on your ticket. The app stores &quot;Saved in this app. No message was sent.&quot; That is the whole hello.
      </p>
    </div>
  );
}
