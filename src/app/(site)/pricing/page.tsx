import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Plans",
  description: "Board plans for a member ticket, a staff desk, and the office flag. No checkout.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap">
      <p className="kicker">Plans</p>
      <h1>Three ways to sit at the board.</h1>
      <p className="lede">Prices are labels for the office. This app has no checkout and takes no payment.</p>
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="card" key={plan.id}>
            <p className="kicker">{plan.highlighted ? "Usual desk" : "Plan"}</p>
            <h2>{plan.name}</h2>
            <p><strong>{plan.price}</strong> <span className="muted">{plan.period}</span></p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="actions">
        <Link className="btn" href="/contact">Ask the office</Link>
      </div>
    </div>
  );
}
