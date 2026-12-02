"use client";
import { niceDate, today } from "@/lib/book";
import { useBiz } from "@/lib/client";
import { btn, card, input } from "@/components/ui";

export default function Holidays() {
  const [biz, act] = useBiz();
  const t = today();
  const list = biz.holidays.filter((h) => h.date >= t).sort((a, b) => a.date.localeCompare(b.date));
  const affected = (h) => biz.bookings.filter((b) => b.date === h.date && b.status === "booked" && (!h.staffId || b.staffId === h.staffId)).length;

  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (await act("holiday", { date: f.get("date"), staffId: f.get("staffId") || null, note: f.get("note") })) form.reset();
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">Holidays & off days</h1>
      <p className="text-ink/60">Blocked days disappear from your booking page. Existing bookings stay, so you can message those customers.</p>
      <div className="mt-5 grid max-w-4xl gap-5 lg:grid-cols-[20rem_1fr]">
        <form onSubmit={add} className={`${card} h-fit space-y-3 p-5`}>
          <h2 className="font-semibold">Block a day</h2>
          <label className="block text-sm">Date<input name="date" type="date" min={t} required className={`${input} mt-1`} /></label>
          <label className="block text-sm">Who
            <select name="staffId" className={`${input} mt-1`}>
              <option value="">Whole {biz.kind} closed</option>
              {biz.staff.map((p) => <option key={p.id} value={p.id}>{p.name} off</option>)}
            </select>
          </label>
          <label className="block text-sm">Note<input name="note" maxLength={60} placeholder="e.g. Diwali, leave, training" className={`${input} mt-1`} /></label>
          <button className={`${btn} w-full bg-sage text-white hover:bg-sage-dark`}>Block day</button>
        </form>
        <section className={card}>
          <h2 className="border-b border-line px-5 py-3 font-semibold">Coming up</h2>
          {!list.length && <p className="px-5 py-10 text-center text-ink/60">No days blocked.</p>}
          <ul className="divide-y divide-line">
            {list.map((h) => {
              const n = affected(h);
              return (
                <li key={h.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{niceDate(h.date)} · {h.note}</span>
                    <span className="block text-sm text-ink/60">
                      {h.staffId ? biz.staff.find((p) => p.id === h.staffId)?.name || "Removed staff" : `Whole ${biz.kind}`}
                      {n > 0 && <span className="text-[#9a4a38]"> · {n} booking{n > 1 ? "s" : ""} already on this day</span>}
                    </span>
                  </span>
                  <button onClick={() => act("unholiday", { id: h.id })} className="rounded-lg px-3 py-1.5 text-sm text-ink/60 hover:bg-cream hover:text-ink">Remove</button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
