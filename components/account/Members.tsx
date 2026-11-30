"use client";

import { useQuery } from "convex/react";
import { anyApi } from "convex/server";
import Link from "next/link";
import { useDeferredValue, useId, useMemo, useState } from "react";
import { INTERESTS, interestLabel } from "./interests";
import Skeleton from "@/components/Skeleton";

const api = anyApi;

type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  village: string;
  district: string;
  interest: string;
  about: string;
  joined: number;
};
type List = { more: boolean; members: Member[] };
type Sort = "newest" | "oldest" | "name";

const DAY = 24 * 60 * 60 * 1000;
const num = new Intl.NumberFormat("en-IN");
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const members = (n: number) => `${num.format(n)} ${n === 1 ? "member" : "members"}`;

/* A date as YYYY-MM-DD in the reader's own time zone. */
function isoDate(t: number) {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const place = (m: Member) => [m.village, m.district].filter(Boolean).join(", ");

/* The admins' view of everyone who has signed in. The server sends the
   list only to an admin; anyone else gets null and this says so. */
export default function Members() {
  const list = useQuery(api.members.list) as List | null | undefined;
  if (list === undefined) return <Skeleton label="Loading members…" lines={6} />;
  if (list === null) {
    return (
      <div className="acard acard--narrow">
        <h2 className="acard__title">Admins only</h2>
        <p className="acard__text">
          You are signed in, but this email address is not one of the Foundation&apos;s admins. If
          it should be, ask whoever looks after the website to add it to ADMIN_EMAILS.
        </p>
        <Link className="button" href="/account">
          Back to My Account
        </Link>
      </div>
    );
  }
  if (!list.members.length) {
    return (
      <div className="acard acard--narrow">
        <h2 className="acard__title">No members yet</h2>
        <p className="acard__text">
          Nobody has signed in yet. Members appear here as soon as they do.
        </p>
      </div>
    );
  }
  return <Board list={list} />;
}

function Board({ list }: { list: List }) {
  const uid = useId();
  const f = (n: string) => `${uid}-${n}`;
  const [search, setSearch] = useState("");
  const [interest, setInterest] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  // Read once when the page opens, for "joined in the last 30 days".
  const [now] = useState(() => Date.now());
  const query = useDeferredValue(search);
  const all = list.members;
  const total = all.length;

  const counts = useMemo(() => {
    const byInterest = new Map<string, number>();
    for (const m of all) byInterest.set(m.interest, (byInterest.get(m.interest) ?? 0) + 1);
    return {
      byInterest,
      recent: all.filter((m) => m.joined >= now - 30 * DAY).length,
      phone: all.filter((m) => m.phone).length,
    };
  }, [all, now]);

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const rows = all.filter((m) => {
      if (interest === "none" ? m.interest !== "" : interest !== "" && m.interest !== interest)
        return false;
      if (!words.length) return true;
      // The phone number also as bare digits, so "98765 43210" finds "9876543210".
      const text = [m.name, m.email, m.phone, m.phone.replace(/\D/g, ""), m.village, m.district, m.about]
        .join(" ")
        .toLowerCase();
      return words.every((w) => text.includes(w));
    });
    // The server sends the newest first.
    if (sort === "oldest") rows.reverse();
    if (sort === "name")
      rows.sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email, "en-IN"));
    return rows;
  }, [all, query, interest, sort]);

  const told = counts.byInterest.get("") ?? 0;

  return (
    <div className="members">
      <dl className="kpis">
        <div className="kpi">
          <dt>Members</dt>
          <dd>
            {num.format(total)}
            {list.more ? "+" : ""}
          </dd>
        </div>
        <div className="kpi">
          <dt>Joined in the last 30 days</dt>
          <dd>{num.format(counts.recent)}</dd>
        </div>
        <div className="kpi">
          <dt>Added a phone number</dt>
          <dd>{num.format(counts.phone)}</dd>
        </div>
        <div className="kpi">
          <dt>Said how they want to help</dt>
          <dd>{num.format(total - told)}</dd>
        </div>
      </dl>

      <div className="members__tools">
        <div className="field members__search">
          <label htmlFor={f("q")}>Search</label>
          <input
            id={f("q")}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, email, phone, village…"
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor={f("interest")}>Wants to help with</label>
          <select id={f("interest")} value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option value="">Everyone ({num.format(total)})</option>
            {INTERESTS.map(([v, label]) => (
              <option key={v} value={v}>
                {label} ({num.format(counts.byInterest.get(v) ?? 0)})
              </option>
            ))}
            <option value="none">Not chosen yet ({num.format(told)})</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor={f("sort")}>Order</label>
          <select id={f("sort")} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name, A to Z</option>
          </select>
        </div>
        <button
          className="button members__csv"
          type="button"
          onClick={() => download(shown)}
          disabled={!shown.length}
        >
          Download CSV
        </button>
      </div>

      <p className="members__count" role="status" aria-live="polite">
        {shown.length
          ? `${shown.length === total ? `All ${members(total)}` : `${num.format(shown.length)} of ${members(total)}`} shown${list.more ? ", from the newest 2,000" : ""}. The download saves the members shown.`
          : "No members match. Try fewer words or another choice."}
      </p>

      {shown.length > 0 && (
        <div className="members__scroll" role="region" aria-labelledby={f("cap")} tabIndex={0}>
          <table className="mtable">
            <caption id={f("cap")} className="visually-hidden">
              Members
            </caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Phone</th>
                <th scope="col">Village or town, district</th>
                <th scope="col">Wants to help with</th>
                <th scope="col">Joined</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((m) => (
                <tr key={m.id}>
                  <th scope="row">
                    {m.name || <span className="mtable__none">No name given</span>}
                    {m.about && (
                      <details className="mtable__about">
                        <summary>Their note</summary>
                        <p>{m.about}</p>
                      </details>
                    )}
                  </th>
                  <td>{m.email ? <a href={`mailto:${m.email}`}>{m.email}</a> : <None />}</td>
                  <td>
                    {m.phone ? (
                      <a className="nowrap" href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}>
                        {m.phone}
                      </a>
                    ) : (
                      <None />
                    )}
                  </td>
                  <td>{place(m) || <None />}</td>
                  <td>{interestLabel(m.interest) ?? <None />}</td>
                  <td>
                    <time className="nowrap" dateTime={isoDate(m.joined)}>
                      {day.format(m.joined)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function None() {
  return <span className="mtable__none">Not given</span>;
}

/* The members shown, as a CSV file that Excel and Google Sheets open with
   Assamese and Bengali names intact (the leading byte-order mark). */
function toCsv(rows: Member[]) {
  const cell = (s: string) => {
    // A cell starting with = + - or @ would run as a formula in a
    // spreadsheet; a leading apostrophe keeps it as plain text.
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = [
    ["Name", "Email", "Phone", "Village or town", "District", "Wants to help with", "Their note", "Joined"],
    ...rows.map((m) => [
      m.name,
      m.email,
      m.phone,
      m.village,
      m.district,
      interestLabel(m.interest) ?? "",
      m.about,
      isoDate(m.joined),
    ]),
  ];
  return "﻿" + lines.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

function download(rows: Member[]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `gsf-members-${isoDate(Date.now())}.csv`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
