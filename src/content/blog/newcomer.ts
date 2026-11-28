import { cta, h2, p, tip, ul, type Post } from "./types";

export const newcomer: Post = {
  id: "newcomer",
  published: "2026-11-27",
  draft: true, // written as a design preview; set to false to publish
  cover: "newcomer",
  related: ["bad-credit", "consumer-proposal"],
  en: {
    title: "Car loans for newcomers to Canada: what you need to qualify",
    description:
      "New to Canada with little or no credit history? Here's who can qualify for a car loan, the documents you'll need, and what to know about licences, insurance and loan terms.",
    category: "New to Canada",
    body: [
      p(
        "Getting a car is often one of the first big steps after moving to Canada, whether it's for work, school runs or simply getting around. The catch is that Canadian lenders rely on Canadian credit history, which you probably don't have yet. Luckily, several lenders run programs built for newcomers.",
      ),

      h2("Who can qualify"),
      p("Newcomer programs are generally open to:"),
      ul(
        "**Permanent residents**, including recent arrivals.",
        "**Work permit holders**, with the loan term usually limited to your permit's expiry date.",
        "**International students**, with some lenders, often with a larger down payment or a co-signer.",
      ),
      p(
        "Instead of a long credit history, these lenders look closely at your income, your job and your status in Canada.",
      ),

      h2("Documents you'll usually need"),
      ul(
        "**Proof of status**: your PR card or Confirmation of Permanent Residence, or your work or study permit.",
        "**Your passport.**",
        "**A valid driver's licence.**",
        "**Proof of income**: a job letter, recent pay stubs or bank statements showing your deposits.",
        "**Proof of address** in Canada, such as a lease or a utility bill.",
      ),

      h2("Driving on a licence from another country"),
      p(
        "In Ontario, new residents can drive on a valid licence from another country for 60 days. In Quebec, you can use it for your first six months. After that you'll need a provincial licence. Both provinces have exchange agreements with a number of countries that can let you swap your licence without taking every test, so check whether yours is one of them early.",
      ),

      cta(),

      h2("Insurance: plan for it early"),
      p(
        "Every province requires insurance before you drive away. Without Canadian driving history, your first quotes may be higher. Ask your previous insurer for a letter confirming your driving record and claims history. Some Canadian insurers will take it into account, which can lower your premium. Get a quote before you choose a vehicle so the total monthly cost fits your budget.",
      ),

      h2("How work permits affect the loan"),
      p(
        "For work permit holders, lenders usually won't set a term that runs past your permit's expiry date. A shorter term means a higher payment for the same amount, so a modest vehicle or a down payment can help keep the payment comfortable.",
      ),

      tip(
        "Start building Canadian credit now",
        "Open a bank account, get a credit card (a secured card works if you're refused a regular one), use it for small purchases and pay it in full every month. A car loan paid on time also builds your history quickly, which helps with everything from renting to your next car.",
      ),

      h2("The bottom line"),
      p(
        "Having no Canadian credit history doesn't mean you can't finance a car. With proof of status and income, newcomer programs can get you on the road while you build your credit. [Start your application]({apply}) to see your options. It takes about 2 minutes and no SIN is needed.",
      ),
    ],
  },
};
