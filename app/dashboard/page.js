"use client";
import Link from "next/link";
import { hhmm, niceDate, nowMin, today } from "@/lib/book";
import { rupees, useBiz } from "@/lib/client";
import { BookingRow } from "@/components/booking";
import { card } from "@/components/ui";

export default function Today() {
  const [biz] = useBiz();
  const t = today();
  const list = biz.bookings.filter((b) => b.date === t).sort((a, b) => a.start - b.start || a.staffId.localeCompare(b.staffId));
  const live = list.filter((b) => b.status !== "cancelled");
  const price = (b) => biz.services.find((s) => s.id === b.serviceId)?.price || 0;
  const now = nowMin();
  const next = live.find((b) => b.status === "booked" && b.start >= now);
  const tomorrow = biz.bookings.filter((b) => b.date > t && b.status === "booked").length;

  return (
    <>
      <h1 className="text-2xl font-semibold">Today · {niceDate(t)}</h1>
      <p className="text-ink/60">{next ? `Next: ${next.name} at ${hhmm(next.start)}` : "No more appointments today."}</p>

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Appointments", live.length],
          ["Still to come", live.filter((b) => b.status === "booked").length],
          ["No-shows", live.filter((b) => b.status === "noshow").length],
          ["Expected today", rupees(live.filter((b) => b.status !== "noshow").reduce((a, b) => a + price(b), 0))],
        ].map(([k, v]) => (
          <div key={k} className={`${card} p-4`}><p className="text-sm text-ink/60">{k}</p><p className="num text-2xl font-semibold">{v}</p></div>
        ))}
      </section>

      <section className={`${card} mt-5`}>
        <h2 className="border-b border-line px-5 py-3 font-semibold">Appointments</h2>
        {!list.length && <p className="px-5 py-10 text-center text-ink/60">Nothing booked today.</p>}
        <ul className="divide-y divide-line">{list.map((b) => <BookingRow key={b.id} b={b} />)}</ul>
      </section>

      <p className="mt-4 text-sm text-ink/60">
        {tomorrow} upcoming bookings after today. <Link href="/dashboard/reminders" className="text-sage underline">See reminders due</Link>
      </p>
    </>
  );
}
