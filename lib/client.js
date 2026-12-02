"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export async function post(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong"), { status: r.status });
  return data;
}

// Owner's business document. Returns [biz, act(action, data), error].
export function useOwner() {
  const [biz, setBiz] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/owner", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) return (location.href = "/login");
      setBiz(await r.json());
    }).catch(() => setError("Could not load. Check your connection."));
  }, []);
  const act = useCallback(async (action, data = {}) => {
    try { setBiz(await post("/api/owner", { action, ...data })); setError(""); return true; }
    catch (e) { setError(e.message); return false; }
  }, []);
  return [biz, act, error];
}

export const waLink = (text, phone = "") => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const intl = (p) => (p && p.length === 10 ? "91" + p : p); // assume India for 10-digit numbers
export const rupees = (n) => "₹" + n.toLocaleString("en-IN");

export const OwnerContext = createContext([null, async () => false, ""]);
export const useBiz = () => useContext(OwnerContext);
export const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const fromTime = (t) => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
