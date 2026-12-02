"use client";
import { useState } from "react";
import { hhmm, niceDate, today } from "@/lib/book";
import { intl, rupees, useBiz, waLink } from "@/lib/client";
import { Pill } from "@/components/booking";
import { card, input } from "@/components/ui";

// One customer per phone number, built from bookings.
function customers(biz) {
  const map = new Map();
  for (const b of biz.bookings) {
    const c = map.get(b.phone) || map.set(b.phone, { phone: b.phone, name: b.name, visits: [] }).get(b.phone);
    c.visits.push(b);
  }
  const t = today();
  return [...map.values()].map((c) => {
    c.visits.sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start);
    const done = c.visits.filter((v) => v.status === "completed");
    return {
      ...c, done: done.length, noshow: c.visits.filter((v) => v.status === "noshow").length,
      spent: done.reduce((a, v) => a + (biz.services.find((s) => s.id === v.serviceId)?.price || 0), 0),
      last: done[0]?.date, next: c.visits.filter((v) => v.status === "booked" && v.date >= t).at(-1),
    };
  }).sort((a, b) => (b.last || "").localeCompare(a.last || ""));
}

export default function Customers() {
  const [biz] = useBiz();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const all = customers(biz);
  const list = all.filter((c) => (c.name + c.phone).toLowerCase().includes(q.toLowerCase().trim()));
  const svc = (id) => biz.services.find((s) => s.id === id)?.name;

  return (
    <>
      <h1 className="text-2xl font-semibold">Customers</h1>
      <p className="text-ink/60">{all.length} people have booked. Tap a name for visit history.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" aria-label="Search customers" className={`${input} mt-4 max-w-sm`} />
      <section className={`${card} mt-4`}>
        <div className="hidden grid-cols-[1fr_6rem_6rem_7rem_8rem] gap-3 border-b border-line px-5 py-2 text-sm text-ink/60 md:grid">
          <span>Name</span><span>Visits</span><span>No-shows</span><span>Spent</span><span>Last visit</span>
        </div>
        {!list.length && <p className="px-5 py-10 text-center text-ink/60">No one matches.</p>}
        <ul className="divide-y divide-line">
          {list.map((c) => (
            <li key={c.phone}>
              <button onClick={() => setOpen(open === c.phone ? null : c.phone)} aria-expanded={open === c.phone}
                className="grid w-full grid-cols-2 gap-x-3 gap-y-1 px-5 py-3 text-left transition-colors hover:bg-cream md:grid-cols-[1fr_6rem_6rem_7rem_8rem] md:items-center">
                <span className="col-span-2 md:col-span-1"><span className="block font-medium">{c.name}</span><span className="num block text-sm text-ink/60">{c.phone}</span></span>
                <span className="num text-sm">{c.done} <span className="text-ink/50 md:hidden">visits</span></span>
                <span className={`num text-sm ${c.noshow ? "text-[#9a4a38]" : ""}`}>{c.noshow} <span className="text-ink/50 md:hidden">no-shows</span></span>
                <span className="num text-sm">{rupees(c.spent)}</span>
                <span className="text-sm">{c.last ? niceDate(c.last) : "New"}</span>
              </button>
              {open === c.phone && (
                <div className="fade-in border-t border-line bg-cream/60 px-5 py-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span>{c.next ? `Next: ${niceDate(c.next.date)}, ${hhmm(c.next.start)}` : "No upcoming booking"}</span>
                    <a target="_blank" rel="noreferrer" href={waLink(`Hi ${c.name.split(" ")[0]}, `, intl(c.phone))} className="font-medium text-[#1f7a4d] underline">WhatsApp {c.name.split(" ")[0]}</a>
                  </div>
                  <ul className="space-y-1 text-sm">
                    {c.visits.map((v) => (
                      <li key={v.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="num w-28 text-ink/70">{niceDate(v.date)}</span>
                        <span className="min-w-0 flex-1">{svc(v.serviceId)} · {biz.staff.find((p) => p.id === v.staffId)?.name}</span>
                        <Pill status={v.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
