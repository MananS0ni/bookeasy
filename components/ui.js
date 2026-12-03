"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";

export function Logo({ light = false }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-semibold tracking-tight ${light ? "text-paper" : "text-ink"}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="10" fill={light ? "#f6f1e9" : "#1c1915"} />
        <path d="M10 9.5h7.2a4 4 0 0 1 0 8H10zM10 17.5h8.4a3.6 3.6 0 0 1 0 7.2H10z" fill="none" stroke={light ? "#1c1915" : "#f6f1e9"} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="23.5" cy="9.5" r="2.4" fill="#b9532c" />
      </svg>
      BookEasy
    </Link>
  );
}

export function DemoButton({ slug = "glow-salon", className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: slug }); router.push("/dashboard"); }}
      className={`rounded-full bg-ink px-6 py-3 font-medium text-paper transition-[background-color,transform] hover:bg-ink-2 active:scale-[0.98] disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

// Initials on a warm tint, picked from the name so a person keeps their colour everywhere.
const TINTS = [["#f1dcc9", "#7a4524"], ["#dbe8df", "#2d5a47"], ["#f3d8d0", "#8a3a29"], ["#ebe2c9", "#6b5520"], ["#e3ddd5", "#4c3f35"], ["#d9e7e5", "#245a55"]];
export function Avatar({ name = "", size = "h-9 w-9 text-sm", className = "" }) {
  const clean = name.replace(/^Dr\.?\s+/i, "").replace(/\(.*\)/, "").trim();
  const initials = clean.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const [bg, fg] = TINTS[[...clean].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-semibold ${size} ${className}`} style={{ background: bg, color: fg }}>{initials}</span>;
}

const PATHS = {
  today: "M12 3v2M12 19v2M4.2 7.5l1.7 1M18.1 15.5l1.7 1M3 12h2M19 12h2M4.2 16.5l1.7-1M18.1 8.5l1.7-1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  calendar: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 3v4M16 3v4",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  bell: "M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  team: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  check: "m5 12.5 4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6 6 18",
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  out: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10",
  link: "M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4",
  reset: "M4 4v6h6M20 20v-6h-6M5.6 15a7 7 0 0 0 12.3 2M18.4 9A7 7 0 0 0 6.1 7",
  plus: "M12 5v14M5 12h14",
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  alert: "M12 9v4M12 17h.01M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z",
  wa: "M4 20l1.3-3.9A8 8 0 1 1 8 18.8zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z",
};
export function Icon({ name, className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center gap-2 text-sm font-normal text-ink/60">
      {checked ? "On" : "Off"}
      <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-accent peer-focus-visible:ring-4 peer-focus-visible:ring-accent/20" />
      <span className="absolute right-[22px] h-5 w-5 rounded-full bg-card shadow transition-transform peer-checked:translate-x-5" />
    </label>
  );
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="rise flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl font-medium tracking-tight md:text-[2.5rem] md:leading-tight">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-ink/60">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export const btn = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-medium transition-[background-color,border-color,transform] active:scale-[0.98] disabled:opacity-50";
export const primary = `${btn} bg-ink text-paper hover:bg-ink-2`;
export const ghost = `${btn} border border-line bg-card hover:border-ink/30`;
export const input = "w-full rounded-xl border border-line bg-card px-4 py-3 outline-none transition-[border-color,box-shadow] placeholder:text-ink/35 focus:border-accent focus:ring-4 focus:ring-accent/15";
export const card = "rounded-3xl border border-line bg-card shadow-[0_1px_0_rgba(28,25,21,0.03),0_8px_24px_-16px_rgba(28,25,21,0.18)]";
