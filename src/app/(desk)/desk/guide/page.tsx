import { Intro } from "@/components/ui";
import { publicBrand } from "@/lib/settings";
import { HELLO_SENTENCE } from "@/lib/words";
import { requireUser } from "@/server/session";

export default async function GuidePage() {
  const brand = await publicBrand();
  await requireUser();
  return (
    <>
      <Intro
        kicker="Guide"
        title="How your ticket is filed"
        lede={`${brand.companyName} is ready when wordEnabled is ${brand.wordEnabled ? "on" : "off"}.`}
      />
      <div className="prose">
        <p>Type one word. Saving queues SAME_WORD. You will see “Waiting for SAME_WORD” until the office runs the queue.</p>
        <p>When the job files the ticket, the list is other members who typed that exact word. A member with a different word is absent.</p>
        <p>A hello stores this sentence and nothing else: {HELLO_SENTENCE}</p>
      </div>
    </>
  );
}
