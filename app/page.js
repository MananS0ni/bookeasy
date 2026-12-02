import Link from "next/link";
import { DemoButton, Logo } from "@/components/ui";

const steps = [
  ["Share your booking link", "Put it in your Instagram bio, Google listing and WhatsApp status. No app for customers to install."],
  ["Customers book a free slot", "They pick a service, a person and a time that is really free. Two people can never get the same slot."],
  ["Remind, then mark the visit", "Ready WhatsApp reminders 24 hours and 2 hours before. Mark completed or no-show, and every visit lands in the customer's history."],
];

const features = [
  ["Today at a glance", "Every appointment for the day with one-tap completed, no-show and cancel."],
  ["Day and week calendar", "One column per staff member, so gaps and double shifts are easy to spot."],
  ["Services and prices", "Change a price or a service length and the booking page follows at once."],
  ["Staff and working hours", "Who does which service, and when each person works."],
  ["Holidays and off days", "Block a festival or one person's leave. Those days vanish from the booking page."],
  ["Customer history", "Visits, no-shows and spend per customer, with WhatsApp one tap away."],
];

function PhoneMock() {
  return (
    <div className="w-64 shrink-0 rounded-[2.5rem] border-[10px] border-ink bg-cream p-4 shadow-xl">
      <p className="text-[10px] text-ink/60">Salon · Satellite Road</p>
      <p className="font-serif text-lg font-semibold text-sage">Glow Salon</p>
      <p className="mt-3 text-xs font-semibold">Pick a day and time</p>
      <div className="mt-2 flex gap-1.5">
        {[["Thu", 3], ["Fri", 4], ["Sat", 5], ["Mon", 7]].map(([d, n], i) => (
          <div key={d} className={`w-11 rounded-lg border py-1 text-center ${i === 1 ? "border-sage bg-sage text-white" : "border-line bg-white"}`}>
            <p className="text-[9px]">{d}</p><p className="num text-sm font-semibold">{n}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[10px] text-ink/60">Afternoon</p>
      <div className="mt-1 grid grid-cols-3 gap-1.5">
        {["12:30", "1:00", "2:15", "3:00", "4:30", "5:15"].map((t, i) => (
          <div key={t} className={`num rounded-lg border py-1.5 text-center text-[11px] ${i === 3 ? "border-sage bg-sage-soft" : "border-line bg-white"}`}>{t} pm</div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-sage py-2 text-center text-xs font-medium text-white">Confirm booking</div>
    </div>
  );
}

function DiaryMock() {
  const cols = [
    ["Anjali", [[0, 2, "Priya · Haircut"], [3, 3, "Hetal · Hair spa"]]],
    ["Riya", [[1, 2, "Nisha · Facial"], [4, 1, "Kruti · Threading"]]],
    ["Kavya", [[0, 1, "Megha · Manicure"], [2, 3, "Sneha · Pedicure"]]],
  ];
  return (
    <div className="hidden w-full max-w-lg rounded-2xl border border-line bg-white p-4 shadow-xl sm:block">
      <p className="text-sm font-semibold">Today</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {cols.map(([name, items]) => (
          <div key={name}>
            <p className="text-xs font-medium">{name}</p>
            <div className="relative mt-1 h-44 rounded-lg bg-cream">
              {items.map(([top, h, label]) => (
                <div key={label} className="absolute inset-x-1 rounded-md border-l-4 border-sage bg-sage-soft px-1.5 py-1 text-[10px]" style={{ top: top * 28 + 4, height: h * 28 - 4 }}>{label}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-3 z-10 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-5xl items-center justify-between rounded-full border border-line bg-white/95 px-4 py-2">
        <Logo />
        <nav className="flex items-center gap-5 text-sm">
          <a href="#how" className="hidden text-ink/60 hover:text-ink sm:inline">How it works</a>
          <Link href="/login" className="hidden text-ink/60 hover:text-ink sm:inline">Log in</Link>
          <DemoButton className="px-4 py-2 text-sm" />
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-16 pb-10 text-center sm:pt-24">
          <h1 className="mx-auto max-w-3xl font-serif text-4xl font-semibold tracking-tight sm:text-6xl">Your own booking page. A diary that keeps itself.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink/70">
            For salons, spas, clinics and physios. Customers book a free slot from their phone; you get a clean calendar and ready WhatsApp reminders.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <DemoButton>Try the owner demo</DemoButton>
            <Link href="/b/glow-salon" className="rounded-full border border-ink/20 bg-white px-6 py-3 font-medium transition-colors hover:border-sage">Book as a customer</Link>
          </div>
          <p className="mt-3 text-sm text-ink/50">Runs on sample data for two fictional businesses in Ahmedabad.</p>
        </section>

        <section className="mx-auto flex max-w-5xl items-end justify-center gap-6 px-4 pb-20">
          <PhoneMock />
          <DiaryMock />
        </section>

        <section id="how" className="border-y border-line bg-white">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-16 sm:grid-cols-3">
            {steps.map(([t, d], i) => (
              <div key={t}>
                <p className="num font-serif text-3xl text-rose">{i + 1}</p>
                <h2 className="mt-2 font-semibold">{t}</h2>
                <p className="mt-1 text-ink/70">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="font-serif text-3xl font-semibold">What the owner gets</h2>
          <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-4">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1 text-ink/70">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-20">
          <h2 className="font-serif text-3xl font-semibold">Two demo businesses</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["glow-salon", "Glow Salon", "Salon · Satellite Road, Ahmedabad", "Haircuts, colour, facials and nails with four stylists."],
              ["careplus-physio", "CarePlus Physio", "Physiotherapy · Vastrapur, Ahmedabad", "Consultations and therapy sessions with three physiotherapists."],
            ].map(([slug, name, where, what]) => (
              <div key={slug} className="rounded-2xl border border-line bg-white p-6">
                <p className="font-serif text-xl font-semibold text-sage">{name}</p>
                <p className="text-sm text-ink/60">{where}</p>
                <p className="mt-3 text-ink/70">{what}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <DemoButton slug={slug} className="px-5 py-2 text-sm">Owner dashboard</DemoButton>
                  <Link href={`/b/${slug}`} className="rounded-full border border-ink/20 px-5 py-2 text-sm font-medium transition-colors hover:border-sage">Booking page</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-6 text-center text-sm text-ink/50">BookEasy · portfolio demo · Next.js, MongoDB, WhatsApp links</footer>
    </>
  );
}
