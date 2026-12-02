"use client";
import { useState } from "react";
import { fromTime, toTime, useBiz } from "@/lib/client";
import { btn, card, input } from "@/components/ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function Staff() {
  const [biz, act] = useBiz();
  const [rows, setRows] = useState(biz.staff);
  const [saved, setSaved] = useState(false);
  const set = (i, patch) => { setSaved(false); setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r))); };
  const setHours = (i, w, v) => set(i, { hours: rows[i].hours.map((x, k) => (k === w ? v : x)) });

  return (
    <>
      <h1 className="text-2xl font-semibold">Staff & working hours</h1>
      <p className="text-ink/60">Customers only see times when the person is working and free.</p>
      <form onSubmit={async (e) => { e.preventDefault(); setSaved(await act("staff", { staff: rows })); }} className="mt-5 max-w-4xl space-y-4">
        {rows.map((p, i) => (
          <section key={p.id || i} className={`${card} p-5`}>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input aria-label="Name" value={p.name} onChange={(e) => set(i, { name: e.target.value })} className={input} required maxLength={60} placeholder="Name" />
              <input aria-label="Role" value={p.role} onChange={(e) => set(i, { role: e.target.value })} className={input} maxLength={60} placeholder="Role" />
              <button type="button" onClick={() => confirm(`Remove ${p.name || "this person"}?`) && setRows(rows.filter((_, j) => j !== i))} className="text-sm text-ink/50 hover:text-ink">Remove</button>
            </div>
            <p className="mt-4 text-sm font-medium">Services</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {biz.services.map((s) => {
                const on = p.serviceIds.includes(s.id);
                return (
                  <label key={s.id} className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors ${on ? "border-sage bg-sage-soft" : "border-line hover:bg-cream"}`}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => set(i, { serviceIds: on ? p.serviceIds.filter((x) => x !== s.id) : [...p.serviceIds, s.id] })} />
                    {s.name}
                  </label>
                );
              })}
            </div>
            <p className="mt-4 text-sm font-medium">Working hours</p>
            <div className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {ORDER.map((w) => {
                const h = p.hours[w];
                return (
                  <div key={w} className="flex items-center gap-2 text-sm">
                    <label className="flex w-20 items-center gap-2"><input type="checkbox" checked={!!h} onChange={() => setHours(i, w, h ? null : [600, 1080])} className="accent-sage" />{DAYS[w]}</label>
                    {h ? (
                      <>
                        <input type="time" step={900} aria-label={`${DAYS[w]} start`} value={toTime(h[0])} onChange={(e) => e.target.value && setHours(i, w, [fromTime(e.target.value), h[1]])} className="rounded-lg border border-line px-2 py-1" />
                        <span className="text-ink/50">to</span>
                        <input type="time" step={900} aria-label={`${DAYS[w]} end`} value={toTime(h[1])} onChange={(e) => e.target.value && setHours(i, w, [h[0], fromTime(e.target.value)])} className="rounded-lg border border-line px-2 py-1" />
                      </>
                    ) : <span className="py-1 text-ink/40">Off</span>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setRows([...rows, { id: "", name: "", role: "", serviceIds: [], hours: [null, ...Array(6).fill([600, 1080])] }])} className={`${btn} border border-line bg-white hover:bg-cream`}>Add person</button>
          <button className={`${btn} bg-sage text-white hover:bg-sage-dark`}>Save</button>
          {saved && <span className="text-sm text-sage" role="status">Saved.</span>}
        </div>
      </form>
    </>
  );
}
