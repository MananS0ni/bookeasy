"use client";
import { useState } from "react";
import { addDays, fill, hhmm, niceDate, nowMin, today } from "@/lib/book";
import { intl, useBiz, waLink } from "@/lib/client";
import { Avatar, Icon, PageHead, Switch, card, input, primary } from "@/components/ui";

const TAGS = ["{name}", "{service}", "{staff}", "{business}", "{date}", "{time}", "{address}"];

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
  const sample = booked.find((b) => b.date >= t) || biz.bookings[0];

  return (
    <>
      <PageHead title="Reminders" sub="Fewer no-shows with a short WhatsApp nudge. In this demo each message opens in WhatsApp, ready to send. With the WhatsApp Business API they go out on their own." />

      <form onSubmit={async (e) => { e.preventDefault(); setSaved(await act("reminders", r)); }} className="mt-6 grid gap-5 lg:grid-cols-2">
        {due.map(([on, tpl, label], i) => (
          <section key={on} style={{ "--i": i + 2 }} className={`${card} rise p-5`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-xl"><Icon name="clock" className="h-4 w-4 text-accent" />{label}</h2>
              <Switch checked={r[on]} onChange={(e) => set(on, e.target.checked)} label={`${label} reminder`} />
            </div>
            <textarea aria-label={`${label} message`} value={r[tpl]} onChange={(e) => set(tpl, e.target.value)} rows={3} maxLength={400} className={`${input} mt-4 text-sm leading-relaxed`} />
            {sample && (
              <div className={`mt-3 rounded-2xl bg-[#e9e1d5] p-3 transition-opacity ${r[on] ? "" : "opacity-40"}`}>
                <p className="max-w-[92%] rounded-2xl rounded-tl-sm bg-card px-3 py-2 text-sm leading-relaxed shadow-sm">{fill(r[tpl], biz, sample)}</p>
              </div>
            )}
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
          <button className={primary}>Save settings</button>
          {saved && <span className="pop flex items-center gap-1.5 text-sm text-sage" role="status"><Icon name="check" />Saved</span>}
          <span className="flex flex-wrap gap-1.5 text-xs text-ink/50">Placeholders: {TAGS.map((x) => <code key={x} className="rounded-md bg-ink/5 px-1.5 py-0.5">{x}</code>)}</span>
        </div>
      </form>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {due.map(([on, tpl, label, title, list]) => (
          <section key={on} className={`${card} overflow-hidden`}>
            <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-4">
              <h2 className="font-serif text-xl">{title}</h2><span className="shrink-0 text-sm text-ink/50">{r[on] ? `${list.length} due` : label}</span>
            </div>
            {!r[on] ? <p className="px-5 py-10 text-center text-ink/55">This reminder is off.</p>
              : !list.length ? <p className="px-5 py-10 text-center text-ink/55">Nothing due right now.</p> : (
              <ul className="divide-y divide-line">
                {list.map((b) => {
                  const msg = fill(r[tpl], biz, b);
                  return (
                    <li key={b.id} className="flex items-start gap-3 px-5 py-4">
                      <Avatar name={b.name} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm"><b className="font-medium">{b.name}</b> <span className="num text-ink/55">· {niceDate(b.date)}, {hhmm(b.start)}</span></span>
                          <a target="_blank" rel="noreferrer" href={waLink(msg, intl(b.phone))} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-wa px-3 py-1.5 text-xs font-medium text-white transition-[background-color,transform] hover:bg-[#186440] active:scale-95"><Icon name="wa" className="h-3.5 w-3.5" />Send</a>
                        </span>
                        <span className="mt-1 line-clamp-2 block text-sm text-ink/60">{msg}</span>
                      </span>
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
