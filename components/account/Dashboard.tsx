"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { INTERESTS, interestLabel } from "./interests";
import Publisher from "./Publisher";
import Skeleton from "@/components/Skeleton";

/* The site's code reaches the Convex functions in convex/profile.ts by name,
   so the static build does not need the generated API types. */
const api = anyApi;

type Profile = {
  email: string;
  name: string;
  phone: string;
  village: string;
  district: string;
  interest: string;
  about: string;
  joined: number;
};

export default function Dashboard() {
  const me = useQuery(api.profile.me) as Profile | null | undefined;
  const { signOut } = useAuthActions();
  const update = useMutation(api.profile.update);
  if (me === undefined) {
    return <Skeleton label="Loading your profile…" lines={4} />;
  }
  if (me === null) {
    return (
      <div className="acard">
        <p className="acard__text">Your session has ended. Please sign in again.</p>
        <button className="button" type="button" onClick={() => void signOut()}>
          Back to sign in
        </button>
      </div>
    );
  }
  return (
    <>
      <DashboardView me={me} onSignOut={() => void signOut()} onSave={update} />
      <MembersLink />
      <Publisher />
    </>
  );
}

/* For admins only: the way to the members dashboard. */
function MembersLink() {
  const isAdmin = useQuery(api.content.isAdmin) as boolean | undefined;
  if (!isAdmin) return null;
  return (
    <section className="acard" aria-labelledby="members-link-title">
      <h2 className="acard__title" id="members-link-title">
        Members
      </h2>
      <p className="acard__text">
        See everyone who has signed in, with the name, phone number and other details each
        member has added, and download the list.
      </p>
      <Link className="button" href="/account/members">
        Open the members dashboard
      </Link>
    </section>
  );
}

/* The signed-in view on its own, given the profile and what to do on
   sign-out and save. */
function DashboardView({
  me,
  onSignOut,
  onSave,
}: {
  me: Profile;
  onSignOut: () => void;
  onSave: (fields: Omit<Profile, "email" | "joined">) => Promise<unknown>;
}) {
  const joined = new Date(me.joined).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const interest = interestLabel(me.interest);

  return (
    <div className="dash">
      <aside className="acard dash__side" aria-label="Your account">
        <p className="dash__hello">Namaste{me.name ? `, ${me.name.split(" ")[0]}` : ""}</p>
        <dl className="dash__facts">
          <div>
            <dt>Signed in as</dt>
            <dd>{me.email}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{joined}</dd>
          </div>
          <div>
            <dt>Wants to help with</dt>
            <dd>{interest ?? "Not chosen yet"}</dd>
          </div>
        </dl>
        <button className="button button--quiet" type="button" onClick={onSignOut}>
          Sign out
        </button>
      </aside>
      <ProfileForm me={me} onSave={onSave} />
    </div>
  );
}

function ProfileForm({
  me,
  onSave,
}: {
  me: Profile;
  onSave: (fields: Omit<Profile, "email" | "joined">) => Promise<unknown>;
}) {
  const uid = useId();
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const f = (n: string) => `${uid}-${n}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const s = (k: string) => String(d.get(k) ?? "");
    setState("saving");
    try {
      await onSave({
        name: s("name"),
        phone: s("phone"),
        village: s("village"),
        district: s("district"),
        interest: s("interest"),
        about: s("about"),
      });
      setState("saved");
    } catch {
      setState("error");
    }
  }

  return (
    <form className="acard form" onSubmit={onSubmit} aria-labelledby={f("t")}>
      <h2 className="acard__title" id={f("t")}>
        Your profile
      </h2>
      <div className="form__grid">
        <div className="field">
          <label htmlFor={f("name")}>Your name</label>
          <input id={f("name")} name="name" autoComplete="name" defaultValue={me.name} maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor={f("phone")}>
            Phone <span className="field__opt">(optional)</span>
          </label>
          <input
            id={f("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue={me.phone}
            maxLength={20}
          />
        </div>
        <div className="field">
          <label htmlFor={f("village")}>
            Village or town <span className="field__opt">(optional)</span>
          </label>
          <input id={f("village")} name="village" defaultValue={me.village} maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor={f("district")}>
            District <span className="field__opt">(optional)</span>
          </label>
          <input id={f("district")} name="district" defaultValue={me.district} maxLength={80} />
        </div>
        <div className="field field--wide">
          <label htmlFor={f("interest")}>How would you like to take part?</label>
          <select id={f("interest")} name="interest" defaultValue={me.interest}>
            <option value="">Choose one</option>
            {INTERESTS.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="field field--wide">
          <label htmlFor={f("about")}>
            Anything you would like us to know <span className="field__opt">(optional)</span>
          </label>
          <textarea id={f("about")} name="about" rows={4} defaultValue={me.about} maxLength={600} />
        </div>
      </div>
      <div className="form__foot">
        <button className="button" type="submit" disabled={state === "saving"} aria-busy={state === "saving"}>
          {state === "saving" ? "Saving…" : "Save profile"}
        </button>
        <p className="form__status" data-state={state} role="status" aria-live="polite">
          {state === "saved"
            ? "Saved."
            : state === "error"
              ? "That did not save. Please try again."
              : "Only you and the Foundation can see this."}
        </p>
      </div>
    </form>
  );
}
