import type { Metadata } from "next";
import MembersApp from "@/components/account/MembersApp";
import PageHero from "@/components/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Members",
    description: "For the Foundation's admins: everyone who has signed in, and the details they added.",
    path: "/account/members/",
  }),
  robots: { index: false, follow: false },
};

export default function MembersPage() {
  return (
    <>
      <PageHero
        trail={[{ href: "/account", label: "My Account" }]}
        label="Members"
        lines={["Members"]}
      >
        <p>
          Everyone who has signed in, with the details they chose to add. Only the Foundation&apos;s
          admins can open this page.
        </p>
      </PageHero>
      <section className="section shell account" aria-label="Members">
        <MembersApp />
      </section>
    </>
  );
}
