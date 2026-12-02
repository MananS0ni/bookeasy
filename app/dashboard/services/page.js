"use client";
import { useState } from "react";
import { useBiz } from "@/lib/client";
import { btn, card, input } from "@/components/ui";

export default function Services() {
  const [biz, act] = useBiz();
  const [rows, setRows] = useState(biz.services);
  const [saved, setSaved] = useState(false);
  const set = (i, k, v) => { setSaved(false); setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r))); };

  return (
    <>
      <h1 className="text-2xl font-semibold">Services & prices</h1>
      <p className="text-ink/60">What customers can book. Length decides which slots are free.</p>
      <form onSubmit={async (e) => { e.preventDefault(); setSaved(await act("services", { services: rows })); }} className={`${card} mt-5 max-w-3xl p-4`}>
        <div className="hidden grid-cols-[1fr_7rem_7rem_2.5rem] gap-2 px-1 pb-2 text-sm text-ink/60 sm:grid"><span>Service</span><span>Minutes</span><span>Price (₹)</span></div>
        <div className="space-y-3 sm:space-y-2">
          {rows.map((r, i) => (
            <div key={r.id || i} className="grid grid-cols-[1fr_1fr_2.5rem] gap-2 sm:grid-cols-[1fr_7rem_7rem_2.5rem]">
              <input aria-label="Service name" value={r.name} onChange={(e) => set(i, "name", e.target.value)} className={`${input} col-span-3 sm:col-span-1`} required maxLength={60} />
              <input aria-label="Minutes" type="number" min={15} step={15} value={r.mins} onChange={(e) => set(i, "mins", e.target.value)} className={input} />
              <input aria-label="Price" type="number" min={0} value={r.price} onChange={(e) => set(i, "price", e.target.value)} className={input} />
              <button type="button" aria-label={`Remove ${r.name}`} onClick={() => setRows(rows.filter((_, j) => j !== i))} className="rounded-xl text-xl text-ink/40 hover:bg-rose-soft hover:text-ink">×</button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setRows([...rows, { id: "", name: "", mins: 30, price: 500 }])} className={`${btn} border border-line hover:bg-cream`}>Add service</button>
          <button className={`${btn} bg-sage text-white hover:bg-sage-dark`}>Save</button>
          {saved && <span className="text-sm text-sage" role="status">Saved. Your booking page is updated.</span>}
        </div>
        <p className="mt-3 text-sm text-ink/50">New services need to be ticked for at least one person under Staff & hours.</p>
      </form>
    </>
  );
}
