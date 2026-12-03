"use client";
import { niceDate, today } from "@/lib/book";
import { useBiz } from "@/lib/client";
import { Icon, PageHead, card, input, primary } from "@/components/ui";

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
      <PageHead title="Holidays & off days" sub="Blocked days disappear from your booking page. Existing bookings stay, so you can message those customers." />
      <div className="mt-6 grid max-w-5xl gap-5 lg:grid-cols-[20rem_1fr]">
        <form onSubmit={add} className={`${card} rise h-fit space-y-4 p-5`} style={{ "--i": 2 }}>
          <h2 className="font-serif text-xl">Block a day</h2>
          <label className="block text-sm font-medium">Date<input name="date" type="date" min={t} required className={`${input} mt-1.5 font-normal`} /></label>
          <label className="block text-sm font-medium">Who
            <select name="staffId" className={`${input} mt-1.5 font-normal`}>
              <option value="">Whole {biz.kind} closed</option>
              {biz.staff.map((p) => <option key={p.id} value={p.id}>{p.name} off</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Note<input name="note" maxLength={60} placeholder="e.g. Diwali, leave, training" className={`${input} mt-1.5 font-normal`} /></label>
          <button className={`${primary} w-full`}>Block day</button>
        </form>
        <section className={`${card} rise overflow-hidden`} style={{ "--i": 3 }}>
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4"><h2 className="font-serif text-xl">Coming up</h2><span className="text-sm text-ink/50">{list.length} blocked</span></div>
          {!list.length && (
            <div className="px-5 py-14 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="leaf" className="h-5 w-5" /></span>
              <p className="mt-3 font-medium">No days blocked</p>
              <p className="text-sm text-ink/55">Every working day is open for booking.</p>
            </div>
          )}
          <ul className="divide-y divide-line">
            {list.map((h) => {
              const n = affected(h);
              const [wd, dd, mm] = niceDate(h.date).replace(",", "").split(" ");
              return (
                <li key={h.id} className="fade-in flex items-center gap-4 px-5 py-4">
                  <span className={`w-14 shrink-0 rounded-2xl py-1.5 text-center ${h.staffId ? "bg-paper" : "bg-ink text-paper"}`}>
                    <span className="block text-[11px] opacity-60">{wd}</span><span className="num block font-serif text-xl leading-tight">{dd}</span><span className="block text-[11px] opacity-60">{mm}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{h.note}</span>
                    <span className="block text-sm text-ink/55">{h.staffId ? biz.staff.find((p) => p.id === h.staffId)?.name || "Removed staff" : `Whole ${biz.kind} closed`}</span>
                    {n > 0 && <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-soft px-2 py-0.5 text-xs text-rose"><Icon name="alert" className="h-3 w-3" />{n} booking{n > 1 ? "s" : ""} already on this day</span>}
                  </span>
                  <button onClick={() => act("unholiday", { id: h.id })} className="rounded-full border border-line px-3 py-1.5 text-sm text-ink/60 transition-colors hover:border-ink/30 hover:text-ink">Remove</button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
