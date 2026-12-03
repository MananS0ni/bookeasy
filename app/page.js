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
    <div className="w-64 shrink-0 overflow-hidden rounded-[2.5rem] border-[9px] border-ink bg-paper text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
      <div className="hero-glow px-4 pt-5 pb-7 text-paper">
        <p className="text-[10px] text-paper/60">Salon · Satellite Road</p>
        <p className="font-serif text-2xl">Glow Salon</p>
      </div>
      <div className="-mt-3 rounded-t-2xl bg-paper p-4">
        <p className="font-serif text-sm">Pick a day and time</p>
        <div className="mt-2 flex gap-1.5">
          {[["Thu", 3], ["Fri", 4], ["Sat", 5], ["Mon", 7]].map(([d, n], i) => (
            <div key={d} className={`w-11 rounded-xl border py-1 text-center ${i === 1 ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>
              <p className="text-[9px] opacity-60">{d}</p><p className="num font-serif text-sm">{n}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] font-medium">Afternoon</p>
        <div className="mt-1 grid grid-cols-3 gap-1.5">
          {["12:30", "1:00", "2:15", "3:00", "4:30", "5:15"].map((t, i) => (
            <div key={t} className={`num rounded-full border py-1.5 text-center text-[10px] ${i === 3 ? "border-accent bg-accent text-white" : "border-line bg-card"}`}>{t} pm</div>
          ))}
        </div>
        <div className="mt-3 rounded-full bg-ink py-2 text-center text-xs font-medium text-paper">Confirm booking</div>
      </div>
    </div>
  );
}

function DiaryMock() {
  const cols = [
    ["Anjali", [[0, 2, "Priya · Haircut", "a"], [3, 3, "Hetal · Hair spa", "a"]]],
    ["Riya", [[1, 2, "Nisha · Facial", "s"], [4, 1, "Kruti · Threading", "a"]]],
    ["Kavya", [[0, 1, "Megha · Manicure", "s"], [2, 3, "Sneha · Pedicure", "a"]]],
  ];
  return (
    <div className="hidden w-full max-w-lg rounded-3xl border border-paper/10 bg-card p-4 text-left text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:block">
      <p className="font-serif text-lg">Today</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {cols.map(([name, items]) => (
          <div key={name}>
            <p className="text-xs font-medium">{name}</p>
            <div className="relative mt-1 h-44 rounded-xl bg-paper">
              {items.map(([top, h, label, k]) => (
                <div key={label} className={`absolute inset-x-1 rounded-md border-l-[3px] px-1.5 py-1 text-[10px] ${k === "a" ? "border-accent bg-accent-soft text-accent-deep" : "border-sage bg-sage-soft text-sage-dark"}`} style={{ top: top * 28 + 4, height: h * 28 - 4 }}>{label}</div>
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
      <div className="hero-glow grain text-paper">
        <header className="sticky top-3 z-10 mx-auto flex w-[calc(100%-2rem)] max-w-5xl translate-y-3 items-center justify-between rounded-full border border-paper/10 bg-ink/70 px-4 py-2 backdrop-blur">
          <Logo light />
          <nav className="flex items-center gap-5 text-sm">
            <a href="#how" className="hidden text-paper/60 hover:text-paper sm:inline">How it works</a>
            <Link href="/login" className="hidden text-paper/60 hover:text-paper sm:inline">Log in</Link>
            <DemoButton className="!bg-paper px-4 py-2 text-sm !text-ink hover:!bg-white" />
          </nav>
        </header>

        <section className="mx-auto max-w-5xl px-4 pt-20 pb-10 text-center sm:pt-28">
          <h1 className="rise mx-auto max-w-3xl font-serif text-5xl font-medium tracking-tight sm:text-7xl">Your own booking page. A diary that keeps itself.</h1>
          <p className="rise mx-auto mt-5 max-w-xl text-lg text-paper/70" style={{ "--i": 2 }}>
            For salons, spas, clinics and physios. Customers book a free slot from their phone; you get a clean calendar and ready WhatsApp reminders.
          </p>
          <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={{ "--i": 4 }}>
            <DemoButton className="!bg-paper !text-ink hover:!bg-white">Try the owner demo</DemoButton>
            <Link href="/b/glow-salon" className="rounded-full border border-paper/25 px-6 py-3 font-medium transition-colors hover:border-paper/60">Book as a customer</Link>
          </div>
          <p className="mt-3 text-sm text-paper/45">Runs on sample data for two fictional businesses in Ahmedabad.</p>
        </section>

        <section className="rise mx-auto flex max-w-5xl items-end justify-center gap-6 px-4 pb-0" style={{ "--i": 6 }}>
          <div className="translate-y-16"><PhoneMock /></div>
          <div className="w-full max-w-lg translate-y-16"><DiaryMock /></div>
        </section>
      </div>
      <main className="flex-1 pt-16">
        <section id="how" className="border-b border-line">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-16 sm:grid-cols-3">
            {steps.map(([t, d], i) => (
              <div key={t}>
                <p className="num font-serif text-4xl text-accent">{i + 1}</p>
                <h2 className="mt-2 font-semibold">{t}</h2>
                <p className="mt-1 text-ink/70">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="font-serif text-4xl tracking-tight">What the owner gets</h2>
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
          <h2 className="font-serif text-4xl tracking-tight">Two demo businesses</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["glow-salon", "Glow Salon", "Salon · Satellite Road, Ahmedabad", "Haircuts, colour, facials and nails with four stylists."],
              ["careplus-physio", "CarePlus Physio", "Physiotherapy · Vastrapur, Ahmedabad", "Consultations and therapy sessions with three physiotherapists."],
            ].map(([slug, name, where, what]) => (
              <div key={slug} className="rounded-3xl border border-line bg-card p-6">
                <p className="font-serif text-2xl">{name}</p>
                <p className="text-sm text-ink/60">{where}</p>
                <p className="mt-3 text-ink/70">{what}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <DemoButton slug={slug} className="px-5 py-2 text-sm">Owner dashboard</DemoButton>
                  <Link href={`/b/${slug}`} className="rounded-full border border-ink/20 px-5 py-2 text-sm font-medium transition-colors hover:border-ink/40">Booking page</Link>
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
