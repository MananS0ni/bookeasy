"use client";
import { Fragment } from "react";
import Link from "next/link";
import { dayOff, hhmm, niceDate, nowMin, today, weekday } from "@/lib/book";
import { intl, rupees, useBiz, waLink } from "@/lib/client";
import { BookingRow } from "@/components/booking";
import { Avatar, Icon, PageHead, card } from "@/components/ui";

const until = (m) => (m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);

export default function Today() {
  const [biz] = useBiz();
  const t = today();
  const list = biz.bookings.filter((b) => b.date === t).sort((a, b) => a.start - b.start || a.staffId.localeCompare(b.staffId));
  const live = list.filter((b) => b.status !== "cancelled");
  const price = (b) => biz.services.find((s) => s.id === b.serviceId)?.price || 0;
  const now = nowMin();
  const next = live.find((b) => b.status === "booked" && b.start >= now);
  // After closing time, "Up next" shows the first booking of the coming days.
  const upcoming = next || biz.bookings.filter((b) => b.date > t && b.status === "booked").sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0];
  const tomorrow = biz.bookings.filter((b) => b.date > t && b.status === "booked").length;
  const toCome = live.filter((b) => b.status === "booked").length;
  const expected = live.filter((b) => b.status !== "noshow").reduce((a, b) => a + price(b), 0);
  const earned = live.filter((b) => b.status === "completed").reduce((a, b) => a + price(b), 0);
  const nowAt = list.findIndex((b) => b.start >= now);
  const greet = now < 720 ? "Good morning" : now < 1020 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHead title={greet} sub={`${niceDate(t)} at ${biz.name} · ${live.length} appointments, ${toCome} still to come`}>
        <Link href="/dashboard/calendar" className="hidden items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-ink/30 sm:inline-flex"><Icon name="calendar" />Open calendar</Link>
      </PageHead>

      <section className={`${card} rise mt-6 grid grid-cols-2 lg:grid-cols-4`} style={{ "--i": 2 }}>
        {[
          ["Appointments", live.length],
          ["Still to come", toCome],
          ["No-shows", live.filter((b) => b.status === "noshow").length],
        ].map(([k, v], i) => (
          <div key={k} className={`p-5 ${i % 2 ? "border-l border-line" : ""} ${i === 2 ? "border-t border-line lg:border-t-0 lg:border-l" : ""}`}>
            <p className="text-sm text-ink/55">{k}</p><p className="num mt-1 font-serif text-4xl">{v}</p>
          </div>
        ))}
        <div className="border-t border-l border-line p-5 lg:border-t-0">
          <p className="text-sm text-ink/55">Expected today</p>
          <p className="num mt-1 font-serif text-4xl">{rupees(expected)}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-sage transition-[width] duration-700" style={{ width: `${expected ? (earned / expected) * 100 : 0}%` }} /></div>
          <p className="num mt-1.5 text-xs text-ink/50">{rupees(earned)} done so far</p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className={`${card} rise overflow-hidden`} style={{ "--i": 4 }}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-xl">Appointments</h2>
            <span className="text-sm text-ink/50">{list.length} today</span>
          </div>
          {!list.length && (
            <div className="px-5 py-14 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="calendar" className="h-5 w-5" /></span>
              <p className="mt-3 font-medium">A quiet day</p>
              <p className="text-sm text-ink/55">Nothing booked today. Share your booking page to fill it.</p>
            </div>
          )}
          <ul className="divide-y divide-line">
            {list.map((b, i) => (
              <Fragment key={b.id}>
                {i === nowAt && i > 0 && (
                  <li aria-label="Now" className="flex items-center gap-3 bg-paper/60 px-5 py-1.5 text-xs font-medium text-accent">
                    <span className="now-dot h-2 w-2 rounded-full bg-accent" />Now · {hhmm(now)}<span className="h-px flex-1 bg-accent/30" />
                  </li>
                )}
                <BookingRow b={b} now={now} />
              </Fragment>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="rise grain hero-glow overflow-hidden rounded-2xl p-5 text-paper" style={{ "--i": 5 }}>
            <p className="text-sm text-paper/60">{next || !upcoming ? "Up next" : "Done for today · next booking"}</p>
            {upcoming ? (
              <>
                <p className="num mt-1 font-serif text-4xl">{hhmm(upcoming.start)}</p>
                <p className="text-sm text-accent-soft">{upcoming.date === t ? until(upcoming.start - now) : niceDate(upcoming.date)}</p>
                <div className="mt-5 flex items-center gap-3">
                  <Avatar name={upcoming.name} size="h-11 w-11 text-sm" />
                  <span className="min-w-0 leading-tight"><span className="block truncate font-medium">{upcoming.name}</span><span className="block truncate text-sm text-paper/60">{biz.services.find((s) => s.id === upcoming.serviceId)?.name} · {biz.staff.find((p) => p.id === upcoming.staffId)?.name.split(" ")[0]}</span></span>
                </div>
                <a target="_blank" rel="noreferrer" href={waLink(`Hi ${upcoming.name.split(" ")[0]}, see you at ${biz.name} at ${hhmm(upcoming.start)}.`, intl(upcoming.phone))}
                  className="mt-5 flex items-center justify-center gap-2 rounded-full bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-transform active:scale-[0.98]"><Icon name="wa" />Message {upcoming.name.split(" ")[0]}</a>
              </>
            ) : <p className="mt-2 font-serif text-2xl">No upcoming appointments.</p>}
          </section>

          <section className={`${card} rise p-5`} style={{ "--i": 6 }}>
            <h2 className="font-serif text-xl">Team today</h2>
            <ul className="mt-4 space-y-4">
              {biz.staff.map((p) => {
                const off = dayOff(biz, p, t);
                const h = p.hours[weekday(t)];
                const mine = live.filter((b) => b.staffId === p.id && b.status !== "noshow");
                const mins = mine.reduce((a, b) => a + b.end - b.start, 0);
                return (
                  <li key={p.id} className="flex items-center gap-3">
                    <Avatar name={p.name} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2 text-sm"><span className="truncate font-medium">{p.name}</span><span className="shrink-0 text-ink/50">{off || `${mine.length} booked`}</span></span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">{!off && <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (mins / (h[1] - h[0])) * 100)}%` }} />}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <Link href="/dashboard/reminders" className={`${card} rise flex items-center gap-3 p-5 transition-colors hover:border-ink/25`} style={{ "--i": 7 }}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="bell" /></span>
            <span className="min-w-0 flex-1 text-sm"><span className="block font-medium">{tomorrow} upcoming bookings</span><span className="text-ink/55">See reminders due</span></span>
            <Icon name="right" className="h-4 w-4 text-ink/30" />
          </Link>
        </aside>
      </div>
    </>
  );
}
