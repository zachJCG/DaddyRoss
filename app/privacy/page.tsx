import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Privacy", description: "What our forms collect and how we use it." };

const sections: { h: string; p: ReactNode[] }[] = [
  {
    h: "What we collect",
    p: [
      "The Get Involved form opens an email to Ross in your own email app, filled in with what you typed: your name, email and/or phone, ZIP code, and — if you ask for a yard sign — your street address, plus any message you add. We get it only when you press send.",
      "This site uses Vercel Web Analytics to count page visits. It doesn’t use cookies and doesn’t identify you personally.",
    ],
  },
  {
    h: "How we use it",
    p: [
      "Only to do what you asked: contact you about volunteering, deliver your yard sign, set up a meet-and-greet, or send campaign updates. We don’t sell or rent your information.",
    ],
  },
  {
    h: "Who sees it",
    p: [
      "Campaign staff and volunteers who need it to follow up with you. Your email goes to the campaign’s inbox; the website itself never receives or keeps what you type in the form.",
      "Donations are handled by ActBlue under ActBlue’s own privacy policy. Campaign email list signups are handled by Mailchimp, and newsletter subscriptions by Substack, each under its own privacy policy.",
    ],
  },
  {
    h: "How to opt out",
    p: [
      "Reply to any message from us and ask to be removed, and we will. You can unsubscribe from the campaign email list or the newsletter from any email they send.",
      <>
        For any other privacy request, email{" "}
        <a href={`mailto:${site.email}`} className="link [overflow-wrap:anywhere]">
          {site.email}
        </a>
        .
      </>,
    ],
  },
];

export default function Privacy() {
  return (
    <>
      <PageHeader label="Privacy" title="Your privacy" lead="Plain language: what we collect, who sees it, and how to opt out." />
      <section className="section">
        <div className="wrap">
          {sections.map((s) => (
            <div key={s.h} data-rv="up" className="mb-12 max-w-2xl">
              <h2 className="h3">{s.h}</h2>
              <div className="mt-3 grid gap-3 text-slate">
                {s.p.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
            </div>
          ))}
          <p className="text-base text-slate">{site.disclaimer}.</p>
        </div>
      </section>
    </>
  );
}
