import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Questions",
  description: "Answers about whole-word matching, hello requests, and what the board refuses to store.",
};

const faqs = [
  ["Does chess match Chess?", "Yes. SAME_WORD lowercases the whole word and then compares it. The letters must be the entire word."],
  ["Why is rowing missing from a chess ticket?", "Rowing is a different word. Only members who typed chess are filed on a chess ticket."],
  ["Does my own name appear on my ticket?", "No. The list is the other members who typed the same word."],
  ["What does a hello send?", "Nothing. It stores the sentence “Saved in this app. No message was sent.”"],
  ["Can I type two words?", "No. The field accepts one word of letters. A space, a digit, or punctuation is refused."],
  ["What if wordEnabled is off?", "SAME_WORD skips the write. Names already filed stay as they are. Pending tickets stay pending until the flag is on and the job runs again."],
  ["Is there a map or a city list?", "No. The board does not collect a location."],
  ["Can staff delete a member?", "No. The delete action refuses staff, even if the form is submitted."],
];

export default function FaqPage() {
  return (
    <div className="wrap">
      <p className="kicker">FAQ</p>
      <h1>Straight answers from the desk.</h1>
      <div className="grid-2">
        {faqs.map(([question, answer]) => (
          <article className="card" key={question}>
            <h2>{question}</h2>
            <p>{answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
