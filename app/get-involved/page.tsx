import type { Metadata } from "next";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import SignupForm from "@/components/SignupForm";

export const metadata: Metadata = { title: "Get Involved", description: "Volunteer, request a yard sign, or host a meet-and-greet with Ross Widenor." };

export default function GetInvolved() {
  return (
    <>
      <PageHeader label="Get Involved" title="Join the team" lead={site.getInvolved.intro} />
      <section className="section bg-paper">
        <div className="wrap max-w-3xl">
          <SignupForm />
        </div>
      </section>
    </>
  );
}
