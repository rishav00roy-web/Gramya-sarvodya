"use client";

import { useConvexAuth } from "convex/react";
import Link from "next/link";
import Members from "./Members";
import { ConvexShell, hasConvex } from "./convex";
import Skeleton from "@/components/Skeleton";

/* The members page runs in the browser like My Account. It shows the list
   only to a signed-in admin; the server checks that again before it sends
   a single member's details. */
export default function MembersApp() {
  if (!hasConvex) {
    return (
      <div className="acard">
        <h2 className="acard__title">Sign-in is being set up</h2>
        <p className="acard__text">
          Members will appear here once member accounts are switched on.
        </p>
      </div>
    );
  }
  return (
    <ConvexShell>
      <Gate />
    </ConvexShell>
  );
}

function Gate() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading) return <Skeleton label="Checking whether you are signed in…" />;
  if (!isAuthenticated) {
    return (
      <div className="acard acard--narrow">
        <h2 className="acard__title">Please sign in</h2>
        <p className="acard__text">
          This page is for the Foundation&apos;s admins. Sign in on My Account with an admin
          email address, then come back here.
        </p>
        <Link className="button" href="/account">
          Go to sign in
        </Link>
      </div>
    );
  }
  return <Members />;
}
