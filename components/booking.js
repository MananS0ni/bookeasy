"use client";
import { hhmm } from "@/lib/book";
import { intl, useBiz, waLink } from "@/lib/client";

export const STATUS = {
  booked: ["Booked", "bg-sage-soft text-sage-dark"],
  completed: ["Completed", "bg-[#eef1ec] text-ink/60"],
  noshow: ["No-show", "bg-rose-soft text-[#9a4a38]"],
  cancelled: ["Cancelled", "bg-[#f1eee9] text-ink/50 line-through"],
};

export function Pill({ status }) {
  const [label, cls] = STATUS[status];
  return <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}

const small = "rounded-lg border border-line px-2.5 py-1 text-xs font-medium transition-colors hover:bg-cream disabled:opacity-50";

// Mark completed / no-show / cancelled, or undo back to booked.
export function StatusActions({ b }) {
  const [biz, act] = useBiz();
  const set = (status) => act("status", { id: b.id, status });
  const first = b.name.split(" ")[0];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {b.status === "booked" ? (
        <>
          <button className={small} onClick={() => set("completed")}>Completed</button>
          <button className={small} onClick={() => set("noshow")}>No-show</button>
          <button className={small} onClick={() => confirm(`Cancel ${first}'s booking?`) && set("cancelled")}>Cancel</button>
        </>
      ) : <button className={small} onClick={() => set("booked")}>Undo</button>}
      <a className={`${small} text-[#1f7a4d]`} target="_blank" rel="noreferrer"
        href={waLink(b.status === "noshow" ? `Hi ${first}, we missed you at ${biz.name} today. Would you like to pick a new time? ${location.origin}/b/${biz.slug}` : `Hi ${first}, `, intl(b.phone))}>WhatsApp</a>
    </div>
  );
}

export function BookingRow({ b, showDate }) {
  const [biz] = useBiz();
  const svc = biz.services.find((s) => s.id === b.serviceId);
  const staff = biz.staff.find((p) => p.id === b.staffId);
  return (
    <li className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:gap-4">
      <span className="num w-20 shrink-0 font-semibold">{showDate && <span className="block text-xs font-normal text-ink/60">{showDate}</span>}{hhmm(b.start)}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{b.name} {b.online && <span className="ml-1 text-xs font-normal text-rose">online</span>}</span>
        <span className="block text-sm text-ink/60">{svc?.name || "Removed service"} · {staff?.name || "Removed"} · {b.end - b.start} min</span>
      </span>
      <Pill status={b.status} />
      <StatusActions b={b} />
    </li>
  );
}
