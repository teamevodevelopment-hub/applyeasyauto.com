import { cta, h2, p, table, tip, ul, type Post } from "./types";

export const consumerProposal: Post = {
  id: "consumer-proposal",
  published: "2026-11-27",
  draft: true, // written as a design preview; set to false to publish
  cover: "proposal",
  related: ["bad-credit", "newcomer"],
  en: {
    title: "Getting a car loan during or after a consumer proposal or bankruptcy",
    description:
      "You can finance a car during or after a consumer proposal or bankruptcy. Here's how long each stays on your credit report, what lenders want to see, and how to prepare.",
    category: "Consumer proposal",
    body: [
      p(
        "A consumer proposal or a bankruptcy is a fresh start, but it can make getting a car feel out of reach, especially when you need one to get to work. The good news is that several lenders in Canada finance people during and after both. Here's what you should know before you apply.",
      ),

      h2("How long it stays on your credit report"),
      p("Both credit bureaus in Canada, Equifax and TransUnion, keep these records for a set time:"),
      table(
        ["Situation", "How long it stays on your report"],
        [
          ["Consumer proposal", "3 years after you finish paying it, or 6 years after you signed it, whichever comes first"],
          ["First bankruptcy", "Generally 6 to 7 years after your discharge, depending on the credit bureau and your province"],
        ],
      ),
      p(
        "You don't have to wait for the record to disappear to get a car loan. It just means lenders will see it, and they'll want to know how you've handled your finances since.",
      ),

      h2("Can you get a car loan during a consumer proposal?"),
      p(
        "Yes. Some lenders specialize in financing people who are still making proposal payments. They generally want to see that your proposal payments are up to date and that your income can comfortably cover both the proposal and a car payment.",
      ),
      p(
        "It's a good idea to let your Licensed Insolvency Trustee know you're planning to finance a vehicle. They can help you check that the new payment fits your budget.",
      ),

      h2("What about during a bankruptcy?"),
      p(
        "Financing is harder before you're discharged, but not impossible. If you're an undischarged bankrupt, the law requires you to tell a lender about your bankruptcy when you apply for credit of $1,000 or more. Talk to your trustee before you apply. Your options usually improve once you've been discharged.",
      ),

      cta(),

      h2("What lenders want to see"),
      ul(
        "**On-time proposal payments.** A clean record of payments since you filed is the strongest thing in your file.",
        "**Stable, documented income.** Pay stubs, bank statements or tax documents that show what you earn.",
        "**A sensible payment.** Lenders look at how much of your income goes to debt. A modest vehicle with a manageable payment is easier to approve.",
        "**Some re-established credit, if you have it.** A secured credit card paid in full each month shows you're rebuilding.",
      ),

      h2("How to prepare before you apply"),
      ul(
        "**Check your credit reports.** You can get your reports for free from Equifax and TransUnion. Make sure your proposal or bankruptcy and the accounts included in it are reported correctly.",
        "**Keep your paperwork handy.** Your proposal or discharge documents, plus proof of income and address.",
        "**Save a down payment if you can.** It lowers what you borrow and can improve your rate.",
        "**Think about the term.** A longer term lowers the payment but costs more overall. The [rate and term table]({rates}) on our Rates page shows the trade-off with real numbers.",
      ),

      tip(
        "Expect a higher rate, and plan to improve it",
        "Rates after a proposal or bankruptcy are usually higher than average, but they can never exceed the legal maximum of 35% APR in Canada. Pay on time for a year or two and your credit will usually be in a much better place, which can open the door to refinancing.",
      ),

      h2("The bottom line"),
      p(
        "A consumer proposal or bankruptcy doesn't have to keep you off the road. Lenders who work with these situations focus on what you've done since you filed. If you'd like us to match you with them, [start your application]({apply}). It takes about 2 minutes and starts with a soft credit check.",
      ),
    ],
  },
};
