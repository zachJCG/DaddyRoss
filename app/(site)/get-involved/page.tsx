import type { Metadata } from "next";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import SignupForm from "@/components/SignupForm";
import ExternalLink from "@/components/ExternalLink";
import { MailIcon } from "@/components/icons";
import Marked from "@/components/motion/Marked";
import YardSign from "@/components/motion/YardSign";

export const metadata: Metadata = {
  title: "Get Involved",
  description: "Volunteer, request a yard sign, or host a meet-and-greet with Ross Widenor.",
};

const row = "flex items-center justify-between gap-4 border-b border-navy/15 py-4 font-semibold transition-colors hover:text-teal-ink";

export default function GetInvolved() {
  return (
    <>
      <PageHeader
        label="Get involved"
        title="Join the team"
        aside={
          <div className="mx-auto mt-10 -mb-6 w-[94%] max-w-96 md:mt-0 md:w-full md:max-w-none md:self-end">
            <YardSign />
          </div>
        }
      >
        <p className="hook mt-6">
          <Marked text={site.getInvolved.hook} phrase={site.getInvolved.hookMarks} />
        </p>
        <p className="mt-5 max-w-lg text-slate">{site.getInvolved.intro}</p>
      </PageHeader>
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div data-rv="up" className="lg:col-span-7">
            <SignupForm contactEmail={site.email} />
          </div>
          <aside aria-labelledby="other-ways" className="lg:col-span-4 lg:col-start-9">
            <h2 id="other-ways" data-rv="up" className="h3">
              Other ways to help
            </h2>
            <ul className="mt-6 border-t border-navy/15">
              <li data-rv="left">
                <ExternalLink href={site.emailListUrl} className={row}>
                  Get Campaign Updates
                </ExternalLink>
              </li>
              <li data-rv="left">
                <ExternalLink href={site.donateUrl} className={row}>
                  Donate on ActBlue
                </ExternalLink>
              </li>
              <li data-rv="left">
                <ExternalLink href={site.newsletter.subscribe} className={row}>
                  {site.newsletter.subscribeLabel}
                </ExternalLink>
              </li>
              <li data-rv="left">
                <a href={`mailto:${site.email}`} className={row}>
                  Email Ross
                  <MailIcon className="shrink-0" />
                </a>
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
