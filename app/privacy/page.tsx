import type { Metadata } from "next";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import Copy from "@/components/Copy";

export const metadata: Metadata = { title: "Privacy", description: "What our forms collect and how we use it." };

const sections = [
  {
    h: "What we collect",
    p: [
      "When you fill out the Get Involved form, we collect what you type in: your name, email and/or phone, ZIP code, and — if you ask for a yard sign — your street address, plus any message you add.",
      "This site uses Vercel Web Analytics to count page visits. It doesn't use cookies and doesn't identify you personally.",
    ],
  },
  {
    h: "How we use it",
    p: [
      "Only to do what you asked: contact you about volunteering, deliver your yard sign, set up a meet-and-greet, or send campaign updates. We don't sell or rent your information.",
    ],
  },
  {
    h: "Who sees it",
    p: [
      "Campaign staff and volunteers who need it to follow up with you. Form submissions are passed to the campaign's inbox or sign-up list; the website itself doesn't keep a copy.",
      "Donations are handled by ActBlue under ActBlue's own privacy policy. Newsletter subscriptions are handled by Substack under Substack's privacy policy.",
    ],
  },
  {
    h: "How to opt out",
    p: [
      "Reply to any message from us and ask to be removed, and we will. You can unsubscribe from the newsletter from any newsletter email.",
      "TODO(ross): Add the campaign contact email for privacy requests.",
    ],
  },
];

export default function Privacy() {
  return (
    <>
      <PageHeader label="Privacy" title="Your privacy" lead="Plain language: what we collect, who sees it, and how to opt out." />
      <section className="section bg-paper">
        <div className="wrap max-w-3xl">
          {sections.map((s) => (
            <div key={s.h} className="mb-12">
              <h2 className="text-2xl font-bold">{s.h}</h2>
              <div className="mt-3 grid gap-3 text-slate">
                {s.p.map((t) => <Copy key={t} text={t} />)}
              </div>
            </div>
          ))}
          <p className="text-base text-slate">{site.disclaimer}.</p>
        </div>
      </section>
    </>
  );
}
