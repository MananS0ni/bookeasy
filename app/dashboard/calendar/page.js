"use client";
import { useState } from "react";
import { addDays, dayOff, hhmm, niceDate, nowMin, today, weekday } from "@/lib/book";
import { useBiz } from "@/lib/client";
import { BookingRow, STATUS } from "@/components/booking";
import { Avatar, Icon, PageHead, card } from "@/components/ui";

const PX = 1.3; // pixels per minute in day view
const BLOCK = {
  booked: "border-accent bg-accent-soft text-accent-deep",
  completed: "border-sage bg-sage-soft text-sage-dark",
  noshow: "border-rose bg-rose-soft text-rose",
};
const nav = "grid h-10 place-items-center rounded-full border border-line bg-card px-3 transition-colors hover:border-ink/30";

export default function Calendar() {
  const [biz] = useBiz();
  const [view, setView] = useState("day");
  const [date, setDate] = useState(today());
  const [sel, setSel] = useState(null);
  const monday = addDays(date, -((weekday(date) + 6) % 7));
  const step = view === "day" ? 1 : 7;
  const live = biz.bookings.filter((b) => b.status !== "cancelled");
  const selected = biz.bookings.find((b) => b.id === sel);
  const count = view === "day" ? live.filter((b) => b.date === date).length : live.filter((b) => b.date >= monday && b.date <= addDays(monday, 6)).length;

  return (
    <>
      <PageHead title={view === "day" ? niceDate(date) : `Week of ${niceDate(monday)}`} sub={`${count} appointments${date === today() && view === "day" ? " today" : ""}`}>
        <div className="flex items-center gap-2 text-sm">
          <div className="flex rounded-full border border-line bg-card p-1">
            {["day", "week"].map((v) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-full px-4 py-1.5 capitalize transition-colors ${view === v ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"}`}>{v}</button>
            ))}
          </div>
          <button aria-label="Previous" onClick={() => setDate(addDays(date, -step))} className={nav}><Icon name="left" /></button>
          <button onClick={() => setDate(today())} className={`${nav} px-4 font-medium`}>Today</button>
          <button aria-label="Next" onClick={() => setDate(addDays(date, step))} className={nav}><Icon name="right" /></button>
        </div>
      </PageHead>

      {selected && (
        <div className={`${card} fade-in relative mt-5 overflow-hidden`}>
          <ul><BookingRow b={selected} showDate={niceDate(selected.date)} /></ul>
          <button aria-label="Close" onClick={() => setSel(null)} className="absolute top-3 right-3 rounded-full p-1.5 text-ink/40 hover:bg-paper hover:text-ink"><Icon name="x" /></button>
        </div>
      )}

      {view === "day" ? <Day biz={biz} date={date} live={live} sel={sel} setSel={setSel} /> : (
        <div className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d, i) => {
            const list = live.filter((b) => b.date === d).sort((a, b) => a.start - b.start);
            const closed = biz.holidays.find((h) => h.date === d && !h.staffId) || (!biz.staff.some((p) => p.hours[weekday(d)]) && { note: "Closed" });
            const isToday = d === today();
            const [wd, dd] = niceDate(d).replace(",", "").split(" ");
            return (
              <div key={d} style={{ "--i": i }} className={`rise min-w-0 md:min-h-[32rem] ${isToday ? "bg-accent-soft/40" : "bg-card"}`}>
                <button onClick={() => { setDate(d); setView("day"); }} className={`flex w-full items-baseline justify-between border-b border-line px-3 pt-3 pb-2 text-left transition-colors hover:bg-paper ${isToday ? "text-accent" : ""}`}>
                  <span><span className="font-serif text-sm text-ink/55 italic">{wd}</span> <span className="num font-serif text-3xl">{dd}</span></span>
                  <span className="num text-xs text-ink/45">{list.length || ""}</span>
                </button>
                {closed && <p className="mx-2 mt-2 rounded-md bg-[repeating-linear-gradient(135deg,#f1ebe2_0_6px,#f8f4ee_6px_12px)] px-2 py-1.5 text-xs text-ink/60">{closed.note}</p>}
                <ul className="space-y-1 p-2">
                  {list.map((b) => (
                    <li key={b.id}>
                      <button onClick={() => setSel(b.id)} className={`w-full truncate rounded-md border-l-2 px-2 py-1 text-left text-xs transition-colors hover:brightness-[0.97] ${BLOCK[b.status]} ${sel === b.id ? "ring-2 ring-ink/70" : ""}`}>
                        <span className="num block font-medium">{hhmm(b.start)}</span>
                        <span className="block truncate opacity-80">{b.name.split(" ")[0]} · {biz.staff.find((p) => p.id === b.staffId)?.name.replace(/^Dr\.\s*/, "").split(" ")[0]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink/55">
        {["booked", "completed", "noshow"].map((s) => <span key={s} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${STATUS[s][2]}`} />{STATUS[s][0]}</span>)}
      </div>
    </>
  );
}

function Day({ biz, date, live, sel, setSel }) {
  const hours = biz.staff.map((p) => p.hours[weekday(date)]).filter(Boolean);
  const open = Math.min(9 * 60, ...hours.map((x) => x[0]));
  const close = Math.max(18 * 60, ...hours.map((x) => x[1]));
  const marks = Array.from({ length: Math.ceil((close - open) / 60) + 1 }, (_, i) => open + i * 60);
  const now = nowMin();
  const showNow = date === today() && now >= open && now <= close;
  return (
    <div className={`${card} rise mt-5 overflow-x-auto`} style={{ "--i": 2 }}>
      <div className="relative flex min-w-[680px]">
        <div className="w-16 shrink-0 border-r border-line pt-16">
          <div className="relative" style={{ height: (close - open) * PX }}>
            {marks.map((m) => <span key={m} className="num absolute right-2 -translate-y-2 font-serif text-sm text-ink/50 italic" style={{ top: (m - open) * PX }}>{hhmm(m).replace(":00", "")}</span>)}
          </div>
        </div>
        {biz.staff.map((p) => {
          const off = dayOff(biz, p, date);
          const h = p.hours[weekday(date)];
          return (
            <div key={p.id} className="min-w-0 flex-1 border-r border-line last:border-r-0">
              <div className="flex h-16 items-center gap-2.5 border-b border-line px-3">
                <Avatar name={p.name} size="h-8 w-8 text-xs" />
                <span className="min-w-0 text-sm leading-tight"><span className="block truncate font-medium">{p.name}</span><span className={`block truncate text-xs ${off ? "text-rose" : "text-ink/50"}`}>{off || p.role}</span></span>
              </div>
              <div className="relative" style={{ height: (close - open) * PX }}>
                {marks.map((m) => <div key={m} className="absolute inset-x-0 border-t border-line" style={{ top: (m - open) * PX }} />)}
                {marks.slice(0, -1).map((m) => <div key={`h${m}`} className="absolute inset-x-0 border-t border-dotted border-line" style={{ top: (m + 30 - open) * PX }} />)}
                {off ? <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#f1ebe2_0_8px,#fbf8f3_8px_16px)]" /> : (
                  <>
                    {h[0] > open && <div className="absolute inset-x-0 top-0 bg-paper" style={{ height: (h[0] - open) * PX }} />}
                    {h[1] < close && <div className="absolute inset-x-0 bottom-0 bg-paper" style={{ height: (close - h[1]) * PX }} />}
                  </>
                )}
                {live.filter((b) => b.date === date && b.staffId === p.id).map((b) => (
                  <button key={b.id} onClick={() => setSel(b.id)}
                    className={`absolute inset-x-1 flex flex-col justify-start overflow-hidden rounded-md border-l-2 px-2 ${b.end - b.start < 30 ? "py-px" : "py-1"} text-left text-xs transition-[filter] hover:z-10 hover:brightness-[0.97] ${BLOCK[b.status]} ${sel === b.id ? "z-10 ring-2 ring-ink/70" : ""}`}
                    style={{ top: (b.start - open) * PX + 1, height: (b.end - b.start) * PX - 2 }}>
                    {b.end - b.start < 30 ? <span className="block truncate text-[10px] leading-3"><b className="font-medium">{b.name}</b> · {hhmm(b.start)}</span> : (
                      <>
                        <span className="block truncate font-serif text-[13px]">{b.name}</span>
                        <span className="block truncate opacity-80">{hhmm(b.start)} · {biz.services.find((s) => s.id === b.serviceId)?.name}</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {showNow && (
          <div className="pointer-events-none absolute right-0 left-[60px] z-20 flex items-center" style={{ top: 64 + (now - open) * PX - 4 }} aria-hidden>
            <span className="now-dot h-2 w-2 rounded-full bg-accent" /><span className="h-[2px] flex-1 bg-accent/70" />
          </div>
        )}
      </div>
    </div>
  );
}
