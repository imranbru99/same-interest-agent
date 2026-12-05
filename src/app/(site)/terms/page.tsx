import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Same Interest board.",
};

export default function TermsPage() {
  return (
    <div className="wrap prose">
      <p className="kicker">Terms</p>
      <h1>Use the board as a name list.</h1>
      <p>You may pin one interest word that you are willing to share with other members of this install. The word should be a real interest, written as a single word.</p>
      <p>You may file a hello only for a name that SAME_WORD has already placed on your ticket. The hello is a local record. You agree that it does not contact that person.</p>
      <p>Staff may keep tickets, the journal, and the job queue. Staff may not change roles and may not delete accounts. Admins may. Keep at least one admin.</p>
      <p>Plans shown on the pricing page are descriptions. They are not an offer to take payment inside this app.</p>
    </div>
  );
}
