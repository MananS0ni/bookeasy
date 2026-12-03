"use client";
import { useState } from "react";
import { useBiz } from "@/lib/client";
import { Icon, PageHead, card, ghost, primary } from "@/components/ui";

const cell = "w-full rounded-xl border border-transparent bg-transparent px-3 py-2.5 outline-none transition-[border-color,background-color,box-shadow] hover:border-line focus:border-accent focus:bg-card focus:ring-4 focus:ring-accent/15";

export default function Services() {
  const [biz, act] = useBiz();
  const [rows, setRows] = useState(biz.services);
  const [saved, setSaved] = useState(false);
  const set = (i, k, v) => { setSaved(false); setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r))); };

  return (
    <>
      <PageHead title="Services & prices" sub="What customers can book. Length decides which slots are free." />
      <form onSubmit={async (e) => { e.preventDefault(); setSaved(await act("services", { services: rows })); }} className={`${card} rise mt-6 max-w-3xl overflow-hidden`} style={{ "--i": 2 }}>
        <div className="hidden grid-cols-[2.25rem_1fr_7.5rem_8rem_2.5rem] gap-2 border-b border-line px-4 py-3 text-xs text-ink/50 sm:grid"><span /><span className="px-3">Service</span><span className="px-3">Length</span><span className="px-3">Price</span></div>
        <div className="divide-y divide-line">
          {rows.map((r, i) => (
            <div key={r.id || i} className="grid grid-cols-[2.25rem_1fr_1fr_2.5rem] items-center gap-x-2 gap-y-1 px-4 py-2.5 sm:grid-cols-[2.25rem_1fr_7.5rem_8rem_2.5rem]">
              <span className="num row-span-2 grid h-9 w-9 place-items-center self-start rounded-full bg-accent-soft font-serif text-sm text-accent-deep sm:row-span-1 sm:self-center">{i + 1}</span>
              <input aria-label="Service name" value={r.name} onChange={(e) => set(i, "name", e.target.value)} className={`${cell} col-span-2 font-medium sm:col-span-1`} required maxLength={60} placeholder="New service" />
              <label className="relative col-start-2 sm:col-start-auto">
                <input aria-label="Minutes" type="number" min={15} step={15} value={r.mins} onChange={(e) => set(i, "mins", e.target.value)} className={`${cell} num pr-11`} />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink/40">min</span>
              </label>
              <label className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink/40">₹</span>
                <input aria-label="Price" type="number" min={0} value={r.price} onChange={(e) => set(i, "price", e.target.value)} className={`${cell} num pl-7`} />
              </label>
              <button type="button" aria-label={`Remove ${r.name}`} onClick={() => setRows(rows.filter((_, j) => j !== i))} className="col-start-4 row-start-1 grid h-9 w-9 place-items-center rounded-full text-ink/35 transition-colors hover:bg-rose-soft hover:text-rose sm:col-start-auto sm:row-start-auto"><Icon name="x" /></button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-paper/50 px-4 py-4">
          <button type="button" onClick={() => setRows([...rows, { id: "", name: "", mins: 30, price: 500 }])} className={`${ghost} py-2.5`}><Icon name="plus" />Add service</button>
          <button className={`${primary} py-2.5`}>Save</button>
          {saved && <span className="pop flex items-center gap-1.5 text-sm text-sage" role="status"><Icon name="check" />Saved. Your booking page is updated.</span>}
        </div>
      </form>
      <p className="mt-3 max-w-3xl text-sm text-ink/50">New services need to be ticked for at least one person under Staff & hours.</p>
    </>
  );
}
