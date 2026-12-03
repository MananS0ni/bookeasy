"use client";
import { useState } from "react";
import { hhmm, niceDate, today } from "@/lib/book";
import { intl, rupees, useBiz, waLink } from "@/lib/client";
import { Pill } from "@/components/booking";
import { Avatar, Icon, PageHead, card, input } from "@/components/ui";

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

const COLS = "md:grid-cols-[minmax(0,1fr)_5rem_6rem_7rem_8rem_1.5rem]";

export default function Customers() {
  const [biz] = useBiz();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const all = customers(biz);
  const list = all.filter((c) => (c.name + c.phone).toLowerCase().includes(q.toLowerCase().trim()));
  const svc = (id) => biz.services.find((s) => s.id === id)?.name;

  return (
    <>
      <PageHead title="Customers" sub={`${all.length} people have booked. Tap a name for visit history.`}>
        <label className="relative block w-full sm:w-72">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" aria-label="Search customers" className={`${input} rounded-full py-2.5 pl-10`} />
        </label>
      </PageHead>
      <section className={`${card} rise mt-6 overflow-hidden`} style={{ "--i": 2 }}>
        <div className={`hidden gap-3 border-b border-line px-5 py-3 text-xs text-ink/50 md:grid ${COLS}`}>
          <span>Name</span><span>Visits</span><span>No-shows</span><span>Spent</span><span>Last visit</span><span />
        </div>
        {!list.length && (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="search" className="h-5 w-5" /></span>
            <p className="mt-3 font-medium">No one matches “{q}”</p>
            <p className="text-sm text-ink/55">Try a first name or the last digits of a phone number.</p>
          </div>
        )}
        <ul className="divide-y divide-line">
          {list.map((c) => {
            const isOpen = open === c.phone;
            return (
              <li key={c.phone} className={isOpen ? "bg-paper/50" : ""}>
                <button onClick={() => setOpen(isOpen ? null : c.phone)} aria-expanded={isOpen}
                  className={`grid w-full grid-cols-3 items-center gap-x-3 gap-y-2 px-5 py-3.5 text-left transition-colors hover:bg-paper/70 ${COLS}`}>
                  <span className="col-span-3 flex min-w-0 items-center gap-3 md:col-span-1">
                    <Avatar name={c.name} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-medium"><span className="truncate">{c.name}</span>{c.done >= 4 && <span className="shrink-0 rounded-full bg-accent-soft px-2 py-px text-[10px] font-medium text-accent-deep">Regular</span>}</span>
                      <span className="num block text-sm text-ink/50">{c.phone}</span>
                    </span>
                  </span>
                  <span className="num text-sm">{c.done} <span className="text-ink/45 md:hidden">visits</span></span>
                  <span className={`num text-sm ${c.noshow ? "font-medium text-rose" : "text-ink/45"}`}>{c.noshow} <span className="font-normal text-ink/45 md:hidden">no-shows</span></span>
                  <span className="num text-sm font-medium">{rupees(c.spent)}</span>
                  <span className="hidden text-sm text-ink/70 md:block">{c.last ? niceDate(c.last) : <span className="text-accent">New</span>}</span>
                  <Icon name="right" className={`hidden h-4 w-4 text-ink/30 transition-transform md:block ${isOpen ? "rotate-90" : ""}`} />
                </button>
                {isOpen && (
                  <div className="fade-in px-5 pb-5 md:pl-[4.25rem]">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className={c.next ? "font-medium text-accent-deep" : "text-ink/55"}>{c.next ? `Next visit: ${niceDate(c.next.date)}, ${hhmm(c.next.start)}` : "No upcoming booking"}</span>
                      <a target="_blank" rel="noreferrer" href={waLink(`Hi ${c.name.split(" ")[0]}, `, intl(c.phone))} className="inline-flex items-center gap-1.5 rounded-full bg-wa px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#186440]"><Icon name="wa" className="h-3.5 w-3.5" />WhatsApp {c.name.split(" ")[0]}</a>
                    </div>
                    <ol className="relative space-y-2 border-l border-line pl-4">
                      {c.visits.map((v, i) => (
                        <li key={v.id} style={{ "--i": i }} className="rise relative flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                          <span className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-card bg-line" />
                          <span className="num w-28 text-ink/60">{niceDate(v.date)}</span>
                          <span className="min-w-0 flex-1">{svc(v.serviceId)} <span className="text-ink/50">· {biz.staff.find((p) => p.id === v.staffId)?.name}</span></span>
                          <Pill status={v.status} />
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
