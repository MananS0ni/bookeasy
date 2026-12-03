"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { post, rupees, waLink } from "@/lib/client";
import { addDays, hhmm, niceDate, today } from "@/lib/book";
import { Avatar, Icon, card, input, primary } from "@/components/ui";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><Booking /></Suspense>;
}

const STEPS = ["Service", "Who", "Time", "Details"];
const DAYS = 14;
const TAGLINE = { salon: "Hair, skin and nails, booked in under a minute.", clinic: "Physiotherapy appointments, booked in under a minute." };

function Booking() {
  const { slug } = useParams();
  const [biz, setBiz] = useState(null);
  const [missing, setMissing] = useState(false);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState({ date: today() });
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    fetch(`/api/biz?b=${slug}`).then((r) => (r.ok ? r.json().then(setBiz) : setMissing(true))).catch(() => setMissing(true));
  }, [slug]);

  useEffect(() => {
    if (step !== 2) return;
    setSlots(null);
    fetch(`/api/biz?b=${slug}&service=${pick.serviceId}&staff=${pick.staffId}&date=${pick.date}`, { cache: "no-store" })
      .then((r) => r.json()).then((d) => setSlots(d.slots || [])).catch(() => setSlots([]));
  }, [step, slug, pick.serviceId, pick.staffId, pick.date]);

  // On phones the hero fills the first screen: bring each new step into view.
  useEffect(() => { if (step || done) document.getElementById("flow")?.scrollIntoView({ behavior: "smooth" }); }, [step, done]);

  if (missing) return <main className="grid flex-1 place-items-center p-6 text-center"><div><p className="font-serif text-2xl">Booking page not found</p><Link href="/" className="mt-2 inline-block text-ink/60 underline">Go home</Link></div></main>;
  if (!biz) return <main className="grid flex-1 place-items-center"><span className="shimmer h-2 w-32 rounded-full" aria-label="Loading" /></main>;

  const svc = biz.services.find((s) => s.id === pick.serviceId);
  const staffName = (id) => biz.staff.find((p) => p.id === id)?.name;
  const go = (patch, next) => { setPick((p) => ({ ...p, ...patch })); setError(""); setStep(next); };
  const pickSlot = (m, staffId) => { setPick((p) => ({ ...p, start: m, assigned: staffId })); setError(""); setTimeout(() => setStep(3), 220); };
  const kindName = biz.kind === "salon" ? "salon" : "clinic";
  const lastDay = addDays(today(), DAYS - 1);

  async function confirm(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try { setDone(await post("/api/biz", { b: slug, ...pick, name: f.get("name"), phone: f.get("phone") })); }
    catch (err) { setError(err.message); if (/taken/.test(err.message)) setStep(2); }
    setBusy(false);
  }

  return (
    <div data-kind={biz.kind} className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)]">
      <header className="relative bg-sand px-5 pt-7 pb-14 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:px-16 lg:py-12">
        <Link href="/" className="text-xs text-ink/45 hover:text-ink/70">BookEasy</Link>
        <div className="rise mt-8 lg:mt-0">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-ink/30 font-serif text-lg italic lg:h-16 lg:w-16 lg:text-2xl">{biz.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
          <p className="mt-6 flex items-center gap-1.5 text-sm text-ink/55"><Icon name="pin" className="h-4 w-4" />{biz.kind === "salon" ? "Salon" : "Physiotherapy clinic"} · {biz.area}</p>
          <h1 className="mt-2 font-serif text-[2.9rem] leading-none font-normal tracking-tight lg:text-[6rem]">{biz.name}</h1>
          <p className="mt-4 max-w-md font-serif text-lg text-ink/70 italic lg:text-2xl">{TAGLINE[biz.kind]}</p>
          <p className="mt-6 max-w-md border-t border-ink/15 pt-4 text-sm leading-relaxed text-ink/60">
            {[`${biz.services.length} services`, `${biz.staff.length} specialists`, `Pay at the ${kindName}`, "Confirmation on WhatsApp"].join("  ·  ")}
          </p>
        </div>
        <div className="mt-10 hidden lg:block">
          <p className="font-serif text-ink/55 italic">The team</p>
          <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-3">
            {biz.staff.map((p) => (
              <li key={p.id} className="flex items-center gap-2.5"><Avatar name={p.name} size="h-10 w-10 text-sm" /><span className="text-sm leading-tight">{p.name}<span className="block text-ink/50">{p.role}</span></span></li>
            ))}
          </ul>
        </div>
      </header>

      <main id="flow" className="relative -mt-6 scroll-mt-0 flex-1 rounded-t-[28px] bg-paper px-5 pt-7 pb-32 lg:mt-0 lg:rounded-none lg:px-14 lg:pt-14 lg:pb-14">
        <div className="mx-auto max-w-md lg:max-w-lg">
          {done ? <Confirmed biz={biz} done={done} /> : (
            <>
              <ol className="mb-8 flex items-center gap-2" aria-label="Booking steps">
                {STEPS.map((s, i) => (
                  <li key={s} className={`flex items-center gap-2 ${i < 3 ? "flex-1" : ""}`}>
                    <button disabled={i > step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} className="flex items-center gap-2 disabled:cursor-default">
                      <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold transition-colors duration-300 ${i < step ? "bg-ink text-paper" : i === step ? "bg-accent text-white" : "border border-line text-ink/40"}`}>
                        {i < step ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
                      </span>
                      <span className={`text-sm ${i === step ? "font-medium" : "hidden text-ink/45 sm:inline"}`}>{s}</span>
                    </button>
                    {i < 3 && <span className="h-px flex-1 bg-line"><span className="block h-full bg-ink transition-[width] duration-500" style={{ width: i < step ? "100%" : "0%" }} /></span>}
                  </li>
                ))}
              </ol>

              {step === 0 && (
                <Section title="Choose a service" key="s0">
                  <div className="border-t border-ink/15">
                  {biz.services.map((s, i) => (
                    <Option key={s.id} i={i} onClick={() => go({ serviceId: s.id, staffId: undefined, start: undefined }, 1)} active={s.id === pick.serviceId}>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className="font-serif text-lg leading-snug transition-colors group-hover:text-accent-deep">{s.name}</span>
                          <span aria-hidden className="min-w-4 flex-1 -translate-y-1 border-b border-dotted border-ink/30" />
                          <span className="num shrink-0 font-serif text-lg">{rupees(s.price)}</span>
                        </span>
                        <span className="block font-serif text-sm text-ink/50 italic">{s.mins} minutes</span>
                      </span>
                    </Option>
                  ))}
                  </div>
                </Section>
              )}

              {step === 1 && (
                <Section title={`Who would you like for ${svc.name.toLowerCase()}?`} key="s1">
                  <div className="border-t border-ink/15">
                  <Option i={0} onClick={() => go({ staffId: "any", start: undefined }, 2)} active={pick.staffId === "any"}>
                    <span className="flex -space-x-2.5">
                      {biz.staff.filter((p) => p.serviceIds.includes(svc.id)).slice(0, 3).map((p) => <Avatar key={p.id} name={p.name} size="h-11 w-11 text-sm" className="ring-2 ring-paper" />)}
                    </span>
                    <span className="min-w-0 flex-1"><span className="block font-serif text-lg">Anyone available</span><span className="block font-serif text-sm text-ink/50 italic">Most open times</span></span>
                    <Icon name="right" className="h-4 w-4 shrink-0 text-ink/30" />
                  </Option>
                  {biz.staff.filter((p) => p.serviceIds.includes(svc.id)).map((p, i) => (
                    <Option key={p.id} i={i + 1} onClick={() => go({ staffId: p.id, start: undefined }, 2)} active={pick.staffId === p.id}>
                      <Avatar name={p.name} size="h-11 w-11 text-sm" />
                      <span className="min-w-0 flex-1"><span className="block font-serif text-lg">{p.name}</span><span className="block font-serif text-sm text-ink/50 italic">{p.role}</span></span>
                      <Icon name="right" className="h-4 w-4 shrink-0 text-ink/30" />
                    </Option>
                  ))}
                  </div>
                </Section>
              )}

              {step === 2 && (
                <Section title="Pick a day and time" key="s2">
                  <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0">
                    {Array.from({ length: DAYS }, (_, i) => addDays(today(), i)).map((d, i) => {
                      const [wd, dd, mm] = niceDate(d).replace(",", "").split(" ");
                      const on = d === pick.date;
                      return (
                        <button key={d} onClick={() => setPick((p) => ({ ...p, date: d, start: undefined }))} aria-pressed={on}
                          className={`w-[60px] shrink-0 rounded-xl border py-2.5 lg:w-auto text-center transition-[background-color,border-color,color,transform] duration-200 active:scale-95 ${on ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink/30"}`}>
                          <span className={`block text-[11px] ${on ? "text-paper/70" : "text-ink/50"}`}>{i === 0 ? "Today" : wd}</span>
                          <span className="num block font-serif text-xl leading-tight">{dd}</span>
                          <span className={`block text-[11px] ${on ? "text-accent-soft" : "text-ink/50"}`}>{mm}</span>
                        </button>
                      );
                    })}
                  </div>
                  {error && <p className="flex items-start gap-2 rounded-2xl bg-rose-soft p-3 text-sm text-rose" role="alert"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
                  {!slots ? (
                    <div className="space-y-3 pt-2" aria-label="Checking free times">
                      <span className="shimmer block h-4 w-24 rounded" />
                      <div className="grid grid-cols-4 gap-px overflow-hidden rounded-xl border border-line bg-line">{Array.from({ length: 8 }, (_, i) => <span key={i} className="h-12 bg-card"><span className="shimmer m-3 block h-5 rounded" /></span>)}</div>
                    </div>
                  ) : !slots.length ? (
                    <div className={`${card} fade-in p-7 text-center`}>
                      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="calendar" className="h-5 w-5" /></span>
                      <p className="mt-3 font-medium">Fully booked on {niceDate(pick.date)}</p>
                      <p className="text-sm text-ink/55">Every slot is taken or the {kindName} is closed.</p>
                      {pick.date < lastDay && <button onClick={() => setPick((p) => ({ ...p, date: addDays(p.date, 1), start: undefined }))} className="mt-4 rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-ink/30">Try {niceDate(addDays(pick.date, 1))}</button>}
                    </div>
                  ) : [["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]].map(([label, a, b]) => {
                    const part = slots.filter(([m]) => m >= a && m < b);
                    return part.length > 0 && (
                      <div key={label} className="fade-in pt-1">
                        <p className="mb-2 flex items-baseline justify-between"><span className="font-serif text-lg italic">{label}</span><span className="text-xs text-ink/45">{part.length} free</span></p>
                        <div className="grid grid-cols-4 gap-px overflow-hidden rounded-xl border border-line bg-line">
                          {part.map(([m, staffId]) => {
                            const on = pick.start === m;
                            return (
                              <button key={m} onClick={() => pickSlot(m, staffId)} aria-pressed={on}
                                className={`num py-3 text-sm transition-colors duration-200 ${on ? "bg-accent font-medium text-white" : "bg-card hover:bg-accent-soft hover:text-accent-deep"}`}>
                                <span className={`inline-block ${on ? "pop" : ""}`}>{hhmm(m)}</span>
                              </button>
                            );
                          })}
                          {Array.from({ length: (4 - (part.length % 4)) % 4 }, (_, i) => <span key={i} className="bg-card" />)}
                        </div>
                      </div>
                    );
                  })}
                </Section>
              )}

              {step === 3 && (
                <Section title="Almost done" key="s3">
                  <Ticket svc={svc} date={pick.date} start={pick.start} staff={staffName(pick.assigned)} foot={<><span>Pay at the {kindName}</span><button type="button" onClick={() => setStep(2)} className="underline underline-offset-2 hover:text-paper">Change time</button></>} />
                  <form onSubmit={confirm} className="space-y-4 pt-2">
                    <label className="block text-sm font-medium">Your name<input name="name" required maxLength={60} autoComplete="name" placeholder="e.g. Priya Sharma" className={`${input} mt-1.5 font-normal`} /></label>
                    <label className="block text-sm font-medium">Mobile number
                      <span className="relative mt-1.5 block">
                        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-normal text-ink/45">+91</span>
                        <input name="phone" required inputMode="tel" maxLength={14} autoComplete="tel" placeholder="10-digit mobile" className={`${input} pl-14 font-normal`} />
                      </span>
                      <span className="mt-1.5 block text-xs font-normal text-ink/45">Your confirmation arrives on WhatsApp.</span>
                    </label>
                    {error && <p className="text-sm text-rose" role="alert">{error}</p>}
                    <button disabled={busy} className={`${primary} w-full py-4 text-base`}>{busy ? "Booking…" : <>Confirm booking<Icon name="right" className="h-4 w-4" /></>}</button>
                    <p className="text-center text-xs text-ink/45">Need to change it later? Just reply on WhatsApp.</p>
                  </form>
                </Section>
              )}
            </>
          )}
          <p className="mt-12 text-center text-xs text-ink/35">Booking by <Link href="/" className="underline">BookEasy</Link> · demo business</p>
        </div>
      </main>

      {!done && svc && (step === 1 || step === 2) && (
        <div className="rise fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3 text-sm">
            <span className="min-w-0"><span className="block truncate font-serif text-base">{svc.name}</span><span className="text-ink/50">{svc.mins} min{pick.staffId && pick.staffId !== "any" ? ` · ${staffName(pick.staffId)}` : ""}</span></span>
            <span className="num shrink-0 font-serif text-xl">{rupees(svc.price)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return <section className="space-y-3"><h2 className="rise pb-1 font-serif text-2xl font-medium tracking-tight">{title}</h2>{children}</section>;
}

function Option({ children, active, onClick, i = 0 }) {
  return (
    <button onClick={onClick} style={{ "--i": i }}
      className={`rise group relative flex w-full items-center gap-4 border-b border-line py-4 pr-1 pl-4 text-left transition-colors duration-200 hover:bg-card ${active ? "bg-card" : ""}`}>
      <span aria-hidden className={`absolute inset-y-3 left-0 w-0.5 rounded-full bg-accent transition-opacity ${active ? "opacity-100" : "opacity-0 group-hover:opacity-40"}`} />
      {children}
    </button>
  );
}

function Ticket({ svc, date, start, staff, foot, refCode }) {
  return (
    <div className="rise grain overflow-hidden rounded-2xl bg-ink text-paper">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-serif text-2xl leading-tight italic">{svc.name}</p>
          {refCode && <span className="num shrink-0 rounded-full border border-paper/20 px-2.5 py-1 text-xs text-paper/70">Ref {refCode}</span>}
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
          <div><dt className="text-xs text-paper/50">When</dt><dd className="num mt-0.5">{niceDate(date)}, {hhmm(start)}</dd></div>
          <div><dt className="text-xs text-paper/50">With</dt><dd className="mt-0.5 flex items-center gap-2"><Avatar name={staff} size="h-6 w-6 text-[10px]" /><span className="truncate">{staff}</span></dd></div>
          <div><dt className="text-xs text-paper/50">Duration</dt><dd className="mt-0.5">{svc.mins} min</dd></div>
          <div><dt className="text-xs text-paper/50">Price</dt><dd className="num mt-0.5">{rupees(svc.price)}</dd></div>
        </dl>
      </div>
      <div className="relative flex items-center justify-between border-t border-dashed border-paper/20 px-5 py-3 text-xs text-paper/60">
        <span className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full bg-paper" /><span className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full bg-paper" />
        {foot}
      </div>
    </div>
  );
}

function Confirmed({ biz, done }) {
  const b = done.booking;
  const svc = biz.services.find((s) => s.id === b.serviceId);
  return (
    <section className="space-y-6">
      <div className="text-center">
        <svg viewBox="0 0 64 64" className="mx-auto h-20 w-20 text-accent" aria-hidden>
          <circle cx="32" cy="32" r="28" className="draw-ring" stroke="currentColor" strokeWidth="1.5" fill="none" transform="rotate(-90 32 32)" />
          <path d="m21 33 7.5 7.5L44 25" className="draw" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 className="rise mt-5 font-serif text-4xl font-normal tracking-tight" style={{ "--i": 30 }}>You&apos;re booked, <span className="italic">{b.name.split(" ")[0]}</span>.</h2>
        <p className="rise mt-2 text-ink/60" style={{ "--i": 34 }}>We look forward to seeing you at {biz.name} on {niceDate(b.date)}.</p>
      </div>
      <div style={{ "--i": 40 }} className="rise">
        <Ticket svc={svc} date={b.date} start={b.start} staff={biz.staff.find((p) => p.id === b.staffId)?.name} refCode={b.id.toUpperCase()}
          foot={<><span className="flex items-center gap-1.5"><Icon name="pin" className="h-3.5 w-3.5" />{biz.area}</span><span>Pay at the {biz.kind}</span></>} />
      </div>
      <div className="rise" style={{ "--i": 48 }}>
        <p className="mb-2 text-sm text-ink/55">The WhatsApp confirmation you&apos;ll receive</p>
        <div className="rounded-2xl bg-sand p-3.5">
          <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-card px-3.5 py-2.5 text-sm leading-relaxed">
            {done.message}
            <span className="mt-1 block text-right text-[10px] text-ink/45">{biz.name} · ✓✓</span>
          </div>
        </div>
      </div>
      <a href={waLink(done.message)} target="_blank" rel="noreferrer" style={{ "--i": 54 }} className="rise flex w-full items-center justify-center gap-2 rounded-full bg-wa px-5 py-4 font-medium text-white transition-[background-color,transform] hover:bg-[#186440] active:scale-[0.98]"><Icon name="wa" />Open in WhatsApp</a>
      <p className="rise text-center text-xs text-ink/45" style={{ "--i": 56 }}>Demo: in a live setup the {biz.kind} sends this to you automatically.</p>
      <button onClick={() => location.reload()} className="w-full text-sm text-ink/60 underline underline-offset-2 hover:text-ink">Book another appointment</button>
    </section>
  );
}
