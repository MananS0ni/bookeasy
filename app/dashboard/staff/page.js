"use client";
import { useState } from "react";
import { fromTime, toTime, useBiz } from "@/lib/client";
import { Avatar, Icon, PageHead, card, ghost, input, primary } from "@/components/ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const time = "num rounded-lg border border-line bg-card px-2 py-1 outline-none focus:border-accent";

export default function Staff() {
  const [biz, act] = useBiz();
  const [rows, setRows] = useState(biz.staff);
  const [saved, setSaved] = useState(false);
  const set = (i, patch) => { setSaved(false); setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r))); };
  const setHours = (i, w, v) => set(i, { hours: rows[i].hours.map((x, k) => (k === w ? v : x)) });

  return (
    <>
      <PageHead title="Staff & working hours" sub="Customers only see times when the person is working and free." />
      <form onSubmit={async (e) => { e.preventDefault(); setSaved(await act("staff", { staff: rows })); }} className="mt-6 grid gap-5 xl:grid-cols-2">
        {rows.map((p, i) => (
          <section key={p.id || i} style={{ "--i": i + 2 }} className={`${card} rise p-5`}>
            <div className="flex items-center gap-3">
              <Avatar name={p.name || "?"} size="h-12 w-12 text-base" />
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                <input aria-label="Name" value={p.name} onChange={(e) => set(i, { name: e.target.value })} className={`${input} py-2.5 font-medium`} required maxLength={60} placeholder="Name" />
                <input aria-label="Role" value={p.role} onChange={(e) => set(i, { role: e.target.value })} className={`${input} py-2.5`} maxLength={60} placeholder="Role" />
              </div>
              <button type="button" aria-label={`Remove ${p.name || "this person"}`} onClick={() => confirm(`Remove ${p.name || "this person"}?`) && setRows(rows.filter((_, j) => j !== i))} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink/35 hover:bg-rose-soft hover:text-rose"><Icon name="x" /></button>
            </div>
            <p className="mt-5 text-sm font-medium">Services</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {biz.services.map((s) => {
                const on = p.serviceIds.includes(s.id);
                return (
                  <label key={s.id} className={`flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/20 ${on ? "border-ink bg-ink text-paper" : "border-line text-ink/60 hover:border-ink/30"}`}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => set(i, { serviceIds: on ? p.serviceIds.filter((x) => x !== s.id) : [...p.serviceIds, s.id] })} />
                    {on && <Icon name="check" className="pop h-3.5 w-3.5 text-accent-soft" />}{s.name}
                  </label>
                );
              })}
            </div>
            <p className="mt-5 text-sm font-medium">Working hours</p>
            <div className="mt-2 divide-y divide-line rounded-2xl border border-line">
              {ORDER.map((w) => {
                const h = p.hours[w];
                return (
                  <div key={w} className="flex items-center gap-2 px-3 py-2 text-sm">
                    <label className="flex w-20 cursor-pointer items-center gap-2"><input type="checkbox" checked={!!h} onChange={() => setHours(i, w, h ? null : [600, 1080])} className="h-4 w-4 accent-[var(--accent)]" /><span className={h ? "font-medium" : "text-ink/45"}>{DAYS[w]}</span></label>
                    {h ? (
                      <>
                        <input type="time" step={900} aria-label={`${DAYS[w]} start`} value={toTime(h[0])} onChange={(e) => e.target.value && setHours(i, w, [fromTime(e.target.value), h[1]])} className={time} />
                        <span className="text-ink/40">to</span>
                        <input type="time" step={900} aria-label={`${DAYS[w]} end`} value={toTime(h[1])} onChange={(e) => e.target.value && setHours(i, w, [h[0], fromTime(e.target.value)])} className={time} />
                      </>
                    ) : <span className="py-1 text-ink/40">Day off</span>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-3 xl:col-span-2">
          <button type="button" onClick={() => setRows([...rows, { id: "", name: "", role: "", serviceIds: [], hours: [null, ...Array(6).fill([600, 1080])] }])} className={ghost}><Icon name="plus" />Add person</button>
          <button className={primary}>Save</button>
          {saved && <span className="pop flex items-center gap-1.5 text-sm text-sage" role="status"><Icon name="check" />Saved</span>}
        </div>
      </form>
    </>
  );
}
