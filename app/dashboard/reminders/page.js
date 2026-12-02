"use client";
import { useState } from "react";
import { addDays, fill, hhmm, niceDate, nowMin, today } from "@/lib/book";
import { intl, useBiz, waLink } from "@/lib/client";
import { btn, card, input } from "@/components/ui";

const TAGS = "{name} {service} {staff} {business} {date} {time} {address}";

export default function Reminders() {
  const [biz, act] = useBiz();
  const [r, setR] = useState(biz.reminders);
  const [saved, setSaved] = useState(false);
  const set = (k, v) => { setSaved(false); setR({ ...r, [k]: v }); };
  const t = today();
  const now = nowMin();
  const booked = biz.bookings.filter((b) => b.status === "booked").sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const due = [
    ["h24", "t24", "24 hours before", "Tomorrow's appointments", booked.filter((b) => b.date === addDays(t, 1))],
    ["h2", "t2", "2 hours before", "Starting in the next 3 hours", booked.filter((b) => b.date === t && b.start >= now && b.start <= now + 180)],
  ];

  return (
    <>
      <h1 className="text-2xl font-semibold">Reminders</h1>
      <p className="max-w-2xl text-ink/60">
        Fewer no-shows with a short WhatsApp nudge. In this demo each message opens in WhatsApp, ready to send.
        With the WhatsApp Business API they go out on their own.
      </p>

      <form onSubmit={async (e) => { e.preventDefault(); setSaved(await act("reminders", r)); }} className="mt-5 grid max-w-5xl gap-4 lg:grid-cols-2">
        {due.map(([on, tpl, label]) => (
          <section key={on} className={`${card} p-5`}>
            <label className="flex items-center justify-between gap-3 font-semibold">
              {label}
              <span className="flex items-center gap-2 text-sm font-normal text-ink/60">
                {r[on] ? "On" : "Off"}
                <input type="checkbox" role="switch" checked={r[on]} onChange={(e) => set(on, e.target.checked)} className="h-5 w-5 accent-sage" />
              </span>
            </label>
            <textarea aria-label={`${label} message`} value={r[tpl]} onChange={(e) => set(tpl, e.target.value)} rows={3} maxLength={400} className={`${input} mt-3 text-sm`} />
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
          <button className={`${btn} bg-sage text-white hover:bg-sage-dark`}>Save settings</button>
          <span className="text-sm text-ink/50">Placeholders: {TAGS}</span>
          {saved && <span className="text-sm text-sage" role="status">Saved.</span>}
        </div>
      </form>

      <div className="mt-6 grid max-w-5xl gap-4 lg:grid-cols-2">
        {due.map(([on, tpl, label, title, list]) => (
          <section key={on} className={card}>
            <h2 className="border-b border-line px-5 py-3 font-semibold">{title} <span className="font-normal text-ink/50">· {label}</span></h2>
            {!r[on] ? <p className="px-5 py-8 text-center text-ink/60">This reminder is off.</p>
              : !list.length ? <p className="px-5 py-8 text-center text-ink/60">Nothing due right now.</p> : (
              <ul className="divide-y divide-line">
                {list.map((b) => {
                  const msg = fill(r[tpl], biz, b);
                  return (
                    <li key={b.id} className="px-5 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm"><b className="font-medium">{b.name}</b> · {niceDate(b.date)}, {hhmm(b.start)}</span>
                        <a target="_blank" rel="noreferrer" href={waLink(msg, intl(b.phone))} className="shrink-0 rounded-lg bg-[#1f7a4d] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#186440]">Send on WhatsApp</a>
                      </div>
                      <p className="mt-2 rounded-xl bg-cream px-3 py-2 text-sm text-ink/80">{msg}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
