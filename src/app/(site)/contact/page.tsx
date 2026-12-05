import type { Metadata } from "next";
import { Flash } from "@/components/ui";
import { readNotes } from "@/lib/query";
import { publicBrand } from "@/lib/settings";
import { submitContact } from "@/server/contact-actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Leave a note for the Same Interest office. The note is stored in the app and no email is sent.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await readNotes(searchParams);
  const brand = await publicBrand();
  return (
    <div className="wrap">
      <p className="kicker">Contact</p>
      <h1>Leave a note on the board.</h1>
      <p className="lede">
        The office label is {brand.supportEmail}. This form saves the note in the app. It does not send email.
      </p>
      <Flash notice={query.notice} error={query.error} />
      <form className="fields" action={submitContact}>
        <label>Name<input name="name" required maxLength={80} /></label>
        <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
        <label>Subject<input name="subject" required maxLength={140} /></label>
        <label>Note<textarea name="message" required minLength={12} maxLength={4000} /></label>
        <button className="btn" type="submit">Save the note</button>
      </form>
    </div>
  );
}
