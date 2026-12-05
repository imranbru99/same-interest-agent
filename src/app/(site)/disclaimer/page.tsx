import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Same Interest lists names for a shared word. It does not introduce people and it does not send messages.",
};

export default function DisclaimerPage() {
  return (
    <div className="wrap prose">
      <p className="kicker">Disclaimer</p>
      <h1>A name on a ticket is not an introduction.</h1>
      <p>
        Same Interest shows that another member typed the same interest word. It does not confirm that they want to meet,
        and it does not pass a message along. The hello sentence is explicit: the request was saved, and no message was sent.
      </p>
      <p>Do not use the board to collect a location, to scrape addresses, or to turn the name list into a mailing list. The CSV is date, word, and names.</p>
    </div>
  );
}
