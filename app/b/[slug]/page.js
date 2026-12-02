"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { post, rupees, waLink } from "@/lib/client";
import { addDays, hhmm, niceDate, today } from "@/lib/book";
import { btn, card, input } from "@/components/ui";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><Booking /></Suspense>;
}

const STEPS = ["Service", "Who", "Time", "Details"];
const DAYS = 14;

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

  if (missing) return <main className="grid flex-1 place-items-center p-6 text-center">Booking page not found. <Link href="/" className="text-sage underline">Go home</Link></main>;
  if (!biz) return <main className="grid flex-1 place-items-center text-ink/60">Loading…</main>;

  const svc = biz.services.find((s) => s.id === pick.serviceId);
  const staffName = (id) => biz.staff.find((p) => p.id === id)?.name;
  const go = (patch, next) => { setPick((p) => ({ ...p, ...patch })); setError(""); setStep(next); };

  async function confirm(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try { setDone(await post("/api/biz", { b: slug, ...pick, name: f.get("name"), phone: f.get("phone") })); }
    catch (err) { setError(err.message); if (/taken/.test(err.message)) setStep(2); }
    setBusy(false);
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-10">
      <header className="py-6">
        <p className="text-sm text-ink/60">{biz.kind === "salon" ? "Salon" : "Physiotherapy clinic"} · {biz.area}</p>
        <h1 className="font-serif text-3xl font-semibold text-sage">{biz.name}</h1>
      </header>

      {done ? <Confirmed biz={biz} done={done} /> : (
        <>
          <ol className="mb-5 grid grid-cols-4 gap-1.5 text-xs">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button disabled={i > step} onClick={() => setStep(i)} className="w-full text-left disabled:cursor-default">
                  <span className={`block h-1 rounded-full ${i <= step ? "bg-sage" : "bg-line"}`} />
                  <span className={`mt-1 block ${i === step ? "font-semibold" : "text-ink/50"}`}>{s}</span>
                </button>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <Section title="Choose a service">
              {biz.services.map((s) => (
                <Option key={s.id} onClick={() => go({ serviceId: s.id, staffId: undefined, start: undefined }, 1)} active={s.id === pick.serviceId}>
                  <span className="font-medium">{s.name}</span>
                  <span className="shrink-0 text-sm text-ink/60">{s.mins} min · {rupees(s.price)}</span>
                </Option>
              ))}
            </Section>
          )}

          {step === 1 && (
            <Section title={`Who would you like for ${svc.name.toLowerCase()}?`}>
              <Option onClick={() => go({ staffId: "any", start: undefined }, 2)} active={pick.staffId === "any"}>
                <span className="font-medium">Anyone available</span><span className="text-sm text-ink/60">Most open times</span>
              </Option>
              {biz.staff.filter((p) => p.serviceIds.includes(svc.id)).map((p) => (
                <Option key={p.id} onClick={() => go({ staffId: p.id, start: undefined }, 2)} active={pick.staffId === p.id}>
                  <span className="font-medium">{p.name}</span><span className="text-sm text-ink/60">{p.role}</span>
                </Option>
              ))}
            </Section>
          )}

          {step === 2 && (
            <Section title="Pick a day and time">
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
                {Array.from({ length: DAYS }, (_, i) => addDays(today(), i)).map((d) => {
                  const [wd, dd, mm] = niceDate(d).replace(",", "").split(" ");
                  return (
                    <button key={d} onClick={() => setPick((p) => ({ ...p, date: d, start: undefined }))} aria-pressed={d === pick.date}
                      className={`w-14 shrink-0 rounded-xl border py-2 text-center transition-colors ${d === pick.date ? "border-sage bg-sage text-white" : "border-line bg-white hover:border-sage"}`}>
                      <span className="block text-xs">{wd}</span><span className="num block text-lg font-semibold">{dd}</span><span className="block text-xs">{mm}</span>
                    </button>
                  );
                })}
              </div>
              {error && <p className="rounded-xl bg-rose-soft p-3 text-sm" role="alert">{error}</p>}
              {!slots ? <p className="py-8 text-center text-ink/60">Checking free times…</p>
                : !slots.length ? <p className={`${card} p-6 text-center text-ink/60`}>No free times on {niceDate(pick.date)}. Try another day.</p>
                : [["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]].map(([label, a, b]) => {
                  const part = slots.filter(([m]) => m >= a && m < b);
                  return part.length > 0 && (
                    <div key={label}>
                      <p className="mb-2 text-sm text-ink/60">{label}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {part.map(([m, staffId]) => (
                          <button key={m} onClick={() => go({ start: m, assigned: staffId }, 3)}
                            className={`num rounded-xl border py-2.5 text-sm transition-colors ${pick.start === m ? "border-sage bg-sage-soft" : "border-line bg-white hover:border-sage"}`}>{hhmm(m)}</button>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </Section>
          )}

          {step === 3 && (
            <Section title="Your details">
              <div className={`${card} p-4 text-sm`}>
                <p className="font-medium">{svc.name} · {rupees(svc.price)}</p>
                <p className="text-ink/70">{niceDate(pick.date)}, {hhmm(pick.start)} · {svc.mins} min</p>
                <p className="text-ink/70">with {staffName(pick.assigned)}</p>
              </div>
              <form onSubmit={confirm} className="space-y-3">
                <label className="block text-sm">Name<input name="name" required maxLength={60} autoComplete="name" className={`${input} mt-1`} /></label>
                <label className="block text-sm">Mobile number<input name="phone" required inputMode="tel" maxLength={14} autoComplete="tel" placeholder="10-digit mobile" className={`${input} mt-1`} /></label>
                {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
                <button disabled={busy} className={`${btn} w-full bg-sage text-white hover:bg-sage-dark`}>{busy ? "Booking…" : "Confirm booking"}</button>
                <p className="text-center text-xs text-ink/50">Pay at the {biz.kind}. Need to change it? Just reply on WhatsApp.</p>
              </form>
            </Section>
          )}
        </>
      )}
      <p className="mt-10 text-center text-xs text-ink/40">Booking by <Link href="/" className="underline">BookEasy</Link> · demo business</p>
    </main>
  );
}

function Section({ title, children }) {
  return <section className="fade-in space-y-3"><h2 className="text-lg font-semibold">{title}</h2>{children}</section>;
}

function Option({ children, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3.5 text-left transition-colors hover:border-sage ${active ? "border-sage" : "border-line"}`}>
      {children}
    </button>
  );
}

function Confirmed({ biz, done }) {
  const b = done.booking;
  const svc = biz.services.find((s) => s.id === b.serviceId);
  return (
    <section className="fade-in space-y-4">
      <div className={`${card} p-5`}>
        <p className="flex items-center gap-2 font-semibold text-sage">
          <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden><circle cx="10" cy="10" r="10" fill="currentColor" /><path d="m6 10 3 3 5-6" stroke="#fff" strokeWidth="2" fill="none" /></svg>
          You&apos;re booked
        </p>
        <p className="mt-3 text-xl font-semibold">{niceDate(b.date)}, {hhmm(b.start)}</p>
        <p className="text-ink/70">{svc.name} with {biz.staff.find((p) => p.id === b.staffId)?.name}</p>
        <p className="mt-2 text-sm text-ink/60">Ref {b.id.toUpperCase()} · {biz.area}</p>
      </div>
      <div>
        <p className="mb-2 text-sm text-ink/60">WhatsApp confirmation you&apos;ll receive</p>
        <div className="rounded-2xl bg-[#ece5dc] p-3">
          <div className="max-w-[88%] rounded-xl rounded-tl-sm bg-white px-3 py-2 text-sm leading-relaxed shadow-sm">
            {done.message}
            <span className="mt-1 block text-right text-[10px] text-ink/50">{biz.name}</span>
          </div>
        </div>
      </div>
      <a href={waLink(done.message)} target="_blank" rel="noreferrer" className={`${btn} block bg-[#1f7a4d] text-center text-white hover:bg-[#186440]`}>Open in WhatsApp</a>
      <p className="text-center text-xs text-ink/50">Demo: in a live setup the {biz.kind} sends this to you automatically.</p>
      <button onClick={() => location.reload()} className="w-full text-sm text-sage underline">Book another appointment</button>
    </section>
  );
}
