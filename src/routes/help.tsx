import { createFileRoute, Link } from "@tanstack/react-router";

import { PageBanner } from "@/components/site/PageBanner";
import { pageMeta } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

const FAQS = [
  {
    answer:
      "Emnoright is a local digital marketplace for Juja, where you can discover businesses, products and services.",
    question: "What is Emnoright?",
  },
  {
    answer: "Anyone. It is built with JKUAT students and Juja residents in mind.",
    question: "Who can use it?",
  },
  {
    answer:
      "Use Explore. You can search, filter by category, location and price, and sort the results.",
    question: "How do I find something?",
  },
  {
    answer:
      "Open For Business, fill in the registration form and we will contact you to complete your listing.",
    question: "How do I register my business?",
  },
  {
    answer:
      "Open the product or service page and follow the steps there. Your order or booking request goes to the provider, who contacts you to confirm it.",
    question: "How do I buy a product or book a service?",
  },
  {
    answer:
      "No payment is taken online. You pay the provider directly once your order or booking is confirmed. If anything is unclear, please contact the provider or us.",
    question: "Which payment methods are available?",
  },
  {
    answer:
      "Please read our Privacy Policy. We handle personal data as the Kenya Data Protection Act, 2019 requires.",
    question: "How is my data used?",
  },
  {
    answer: `Use the Contact page or email ${EMAIL}.`,
    question: "How do I contact you?",
  },
] as const;

export const Route = createFileRoute("/help")({
  component: Help,
  head: () => ({
    meta: pageMeta(
      "Help and FAQ | Emnoright",
      "Answers to common questions about using Emnoright, listing a business and buying in Juja.",
    ),
  }),
});

function Help() {
  return (
    <>
      <PageBanner eyebrow="Help" title="Help and FAQ" />
      <section className="wrap section max-w-[48rem]!">
        <div className="space-y-3">
          {FAQS.map((faq) => (
            <details key={faq.question} className="card p-5">
              <summary className="font-display cursor-pointer font-bold">{faq.question}</summary>
              <p className="mt-3 break-words text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-8">
          Still stuck?{" "}
          <Link to="/contact" className="font-semibold text-blue">
            Contact us
          </Link>
          .
        </p>
      </section>
    </>
  );
}
