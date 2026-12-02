"use client";
import { useState } from "react";
import { addDays, dayOff, hhmm, niceDate, today, weekday } from "@/lib/book";
import { useBiz } from "@/lib/client";
import { BookingRow, STATUS } from "@/components/booking";
import { card } from "@/components/ui";

const PX = 1.3; // pixels per minute in day view

export default function Calendar() {
  const [biz] = useBiz();
  const [view, setView] = useState("day");
  const [date, setDate] = useState(today());
  const [sel, setSel] = useState(null);
  const monday = addDays(date, -((weekday(date) + 6) % 7));
  const step = view === "day" ? 1 : 7;
  const live = biz.bookings.filter((b) => b.status !== "cancelled");
  const selected = biz.bookings.find((b) => b.id === sel);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{view === "day" ? niceDate(date) : `Week of ${niceDate(monday)}`}</h1>
        <div className="flex items-center gap-2 text-sm">
          <div className="flex rounded-xl border border-line bg-white p-1">
            {["day", "week"].map((v) => (
              <button key={v} onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 capitalize ${view === v ? "bg-sage text-white" : "hover:bg-cream"}`}>{v}</button>
            ))}
          </div>
          <button aria-label="Previous" onClick={() => setDate(addDays(date, -step))} className="rounded-xl border border-line bg-white px-3 py-2 hover:bg-cream">←</button>
          <button onClick={() => setDate(today())} className="rounded-xl border border-line bg-white px-3 py-2 hover:bg-cream">Today</button>
          <button aria-label="Next" onClick={() => setDate(addDays(date, step))} className="rounded-xl border border-line bg-white px-3 py-2 hover:bg-cream">→</button>
        </div>
      </div>

      {selected && (
        <ul className={`${card} fade-in mt-4`}>
          <BookingRow b={selected} showDate={niceDate(selected.date)} />
        </ul>
      )}

      {view === "day" ? <Day biz={biz} date={date} live={live} sel={sel} setSel={setSel} /> : (
        <div className="mt-4 grid gap-3 md:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => {
            const list = live.filter((b) => b.date === d).sort((a, b) => a.start - b.start);
            const closed = biz.holidays.find((h) => h.date === d && !h.staffId) || (!biz.staff.some((p) => p.hours[weekday(d)]) && { note: "Closed" });
            return (
              <div key={d} className={`${card} min-w-0 p-2 ${d === today() ? "ring-2 ring-sage/40" : ""}`}>
                <button onClick={() => { setDate(d); setView("day"); }} className="w-full rounded-lg px-1 py-1 text-left text-sm font-semibold hover:bg-cream">
                  {niceDate(d)} <span className="font-normal text-ink/50">· {list.length}</span>
                </button>
                {closed && <p className="mt-1 rounded-lg bg-rose-soft px-2 py-1 text-xs">{closed.note}</p>}
                <ul className="mt-1 space-y-1">
                  {list.map((b) => (
                    <li key={b.id}>
                      <button onClick={() => setSel(b.id)} className={`w-full truncate rounded-lg px-2 py-1 text-left text-xs ${STATUS[b.status][1]} ${sel === b.id ? "ring-2 ring-sage" : ""}`}>
                        <span className="num block font-medium">{hhmm(b.start)}</span>
                        <span className="block truncate">{b.name.split(" ")[0]} · {biz.staff.find((p) => p.id === b.staffId)?.name.split(" ")[0]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function Day({ biz, date, live, sel, setSel }) {
  const hours = biz.staff.map((p) => p.hours[weekday(date)]).filter(Boolean);
  const open = Math.min(9 * 60, ...hours.map((x) => x[0]));
  const close = Math.max(18 * 60, ...hours.map((x) => x[1]));
  const marks = Array.from({ length: Math.ceil((close - open) / 60) + 1 }, (_, i) => open + i * 60);
  return (
    <div className={`${card} mt-4 overflow-x-auto`}>
      <div className="flex min-w-[640px]">
        <div className="w-16 shrink-0 border-r border-line pt-12">
          <div className="relative" style={{ height: (close - open) * PX }}>
            {marks.map((m) => <span key={m} className="num absolute right-2 -translate-y-2 text-xs text-ink/50" style={{ top: (m - open) * PX }}>{hhmm(m).replace(":00", "")}</span>)}
          </div>
        </div>
        {biz.staff.map((p) => {
          const off = dayOff(biz, p, date);
          const h = p.hours[weekday(date)];
          return (
            <div key={p.id} className="min-w-0 flex-1 border-r border-line last:border-r-0">
              <p className="h-12 truncate border-b border-line px-2 pt-2 text-sm font-medium">{p.name}<span className="block text-xs font-normal text-ink/50">{off || p.role}</span></p>
              <div className="relative" style={{ height: (close - open) * PX }}>
                {marks.map((m) => <div key={m} className="absolute inset-x-0 border-t border-line/60" style={{ top: (m - open) * PX }} />)}
                {off ? <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#f1eee9_0_8px,#faf7f2_8px_16px)]" /> : (
                  <>
                    {h[0] > open && <div className="absolute inset-x-0 top-0 bg-cream" style={{ height: (h[0] - open) * PX }} />}
                    {h[1] < close && <div className="absolute inset-x-0 bottom-0 bg-cream" style={{ height: (close - h[1]) * PX }} />}
                  </>
                )}
                {live.filter((b) => b.date === date && b.staffId === p.id).map((b) => (
                  <button key={b.id} onClick={() => setSel(b.id)}
                    className={`absolute inset-x-1 flex flex-col justify-start overflow-hidden rounded-lg border-l-4 px-2 ${b.end - b.start < 30 ? "py-px" : "py-1"} text-left text-xs transition-shadow hover:shadow ${b.status === "booked" ? "border-sage bg-sage-soft" : b.status === "noshow" ? "border-rose bg-rose-soft" : "border-ink/20 bg-[#eef1ec] text-ink/60"} ${sel === b.id ? "ring-2 ring-sage" : ""}`}
                    style={{ top: (b.start - open) * PX + 1, height: (b.end - b.start) * PX - 2 }}>
                    {b.end - b.start < 30 ? <span className="block truncate text-[10px] leading-3"><b className="font-medium">{b.name}</b> · {hhmm(b.start)}</span> : (
                      <>
                        <span className="block truncate font-medium">{b.name}</span>
                        <span className="block truncate">{hhmm(b.start)} · {biz.services.find((s) => s.id === b.serviceId)?.name}</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
