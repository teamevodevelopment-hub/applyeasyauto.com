import { cta, h2, p, tip, ul, type Post } from "./types";

export const badCredit: Post = {
  id: "bad-credit",
  published: "2026-11-27",
  draft: true, // written as a design preview; set to false to publish
  cover: "credit",
  related: ["consumer-proposal", "newcomer"],
  en: {
    title: "Bad credit car loans in Ontario and Quebec: how they really work",
    description:
      "A low credit score doesn't automatically mean no. Here's what lenders look at, what to expect on rate and term, and how to improve your chances of approval.",
    category: "Bad credit",
    body: [
      p(
        "If a bank has turned you down for a car loan, it's easy to assume nobody will say yes. In practice, a lot of lenders in Canada work specifically with people whose credit has taken a hit. They look at more than your score, and they price the loan for the risk instead of refusing it outright.",
      ),
      p("Here's how bad credit car loans actually work, what you can expect, and what you can do to get a better result."),

      h2("What counts as bad credit in Canada?"),
      p(
        "Canadian credit scores run from 300 to 900. On Equifax Canada's scale, a score from 560 to 659 is considered fair and anything under 560 is considered poor. Late payments, accounts in collections, maxed-out credit cards, a consumer proposal or a bankruptcy can all push a score into those ranges.",
      ),
      p(
        "There's no single cut-off for a car loan. Each lender sets its own criteria, and some run programs designed for scores in the 500s or for people rebuilding after a proposal or bankruptcy.",
      ),

      h2("What lenders look at besides your score"),
      p("When your score is low, the rest of your file matters more. A lender will usually look at:"),
      ul(
        "**Your income** and how steady it is: how long you've been at your job, and whether you can show pay stubs, bank deposits or tax documents.",
        "**Your existing debts**, and how much of your monthly income already goes to payments.",
        "**How long you've lived at your address.** Stability counts.",
        "**The vehicle**: its age, kilometres and price compared with its value.",
        "**Your down payment or trade-in**, which lowers the amount the lender has at risk.",
        "**What happened since your credit dropped.** Recent on-time payments go a long way.",
      ),

      h2("What to expect on rate and term"),
      p(
        "Rates for bad credit car loans are higher than the ones advertised for strong credit, because the lender is taking on more risk. By law, though, no lender in Canada may charge more than 35% APR. That cap has applied under the Criminal Code since January 1, 2025.",
      ),
      p("You may also see conditions like:"),
      ul(
        "A **shorter maximum term**, or limits on how old or how expensive the vehicle can be.",
        "A request for a **down payment** or a **co-signer**.",
        "A **maximum payment** based on your income, which decides the price range of vehicles you can choose from.",
      ),
      p(
        "Before you sign anything, you should see the APR, the term, the payment and the total cost of borrowing in writing. Read them, and ask about anything that isn't clear.",
      ),

      cta(),

      h2("How to improve your chances of approval"),
      ul(
        "**Have your income documents ready.** Recent pay stubs or three months of bank statements make a file much stronger, especially if you're self-employed or paid in cash deposits.",
        "**Set a realistic budget.** A payment that fits comfortably is easier to approve than one that stretches you. Our [payment calculator]({calculator}) gives you a starting point.",
        "**Put something down if you can.** Even a small down payment or a trade-in lowers what you borrow and can improve the rate.",
        "**Pick the vehicle after the approval.** Choosing a vehicle that fits your approval, not the other way around, avoids disappointment.",
        "**Consider a co-signer.** Someone with strong credit and income can help you qualify for a better rate. They become equally responsible for the loan, so make sure you both understand that.",
      ),

      tip(
        "Optional products are optional",
        "Extended warranties, payment protection insurance and similar add-ons can be useful, but they're never required to get approved. Ask what each one costs and decline anything you don't want.",
      ),

      h2("Use the loan to rebuild your credit"),
      p(
        "A car loan paid on time, every time, is one of the best ways to rebuild your credit history. Ask your lender whether it reports your payments to Equifax and TransUnion, set up automatic payments so you never miss one, and keep your other balances low. Many people who start with a higher rate are able to refinance later on better terms once their credit has improved.",
      ),

      h2("The bottom line"),
      p(
        "Bad credit makes a car loan cost more, but it rarely makes one impossible. The key is applying with lenders who work with your situation, being upfront about your income and budget, and reading the numbers before you sign. If you'd like help finding those lenders, [start your application]({apply}). It takes about 2 minutes and won't affect your credit score.",
      ),
    ],
  },
};
