"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#3f6b5c" />
        <rect x="8" y="9" width="16" height="15" rx="3" fill="none" stroke="#faf7f2" strokeWidth="2" />
        <path d="M8 14h16M12 7v4M20 7v4" stroke="#faf7f2" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="19" r="2" fill="#d98c7a" />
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
      className={`rounded-full bg-sage px-6 py-3 font-medium text-white transition-colors hover:bg-sage-dark disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export const btn = "rounded-xl px-5 py-3 font-medium transition-colors disabled:opacity-50";
export const input = "w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-sage focus:ring-2 focus:ring-sage/20";
export const card = "rounded-2xl border border-line bg-white";
