"use client";
import { hhmm } from "@/lib/book";
import { intl, useBiz, waLink } from "@/lib/client";
import { Avatar, Icon } from "@/components/ui";

export const STATUS = {
  booked: ["Booked", "bg-accent-soft text-accent-deep", "bg-accent"],
  completed: ["Completed", "bg-sage-soft text-sage-dark", "bg-sage"],
  noshow: ["No-show", "bg-rose-soft text-rose", "bg-rose"],
  cancelled: ["Cancelled", "bg-ink/5 text-ink/45 line-through", "bg-ink/25"],
};

export function Pill({ status }) {
  const [label, cls, dot] = STATUS[status];
  return (
    <span key={status} className={`pop inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{label}
    </span>
  );
}

const small = "inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-95 disabled:opacity-50";

// Mark completed / no-show / cancelled, or undo back to booked.
export function StatusActions({ b }) {
  const [biz, act] = useBiz();
  const set = (status) => act("status", { id: b.id, status });
  const first = b.name.split(" ")[0];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {b.status === "booked" ? (
        <>
          <button className={`${small} hover:border-sage hover:bg-sage-soft hover:text-sage-dark`} onClick={() => set("completed")}><Icon name="check" className="h-3.5 w-3.5" />Completed</button>
          <button className={`${small} hover:border-rose/40 hover:bg-rose-soft hover:text-rose`} onClick={() => set("noshow")}>No-show</button>
          <button className={`${small} hover:border-ink/30`} onClick={() => confirm(`Cancel ${first}'s booking?`) && set("cancelled")}>Cancel</button>
        </>
      ) : <button className={`${small} hover:border-ink/30`} onClick={() => set("booked")}><Icon name="undo" className="h-3.5 w-3.5" />Undo</button>}
      <a className={`${small} text-wa hover:border-wa/40 hover:bg-wa/5`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${first}`}
        href={waLink(b.status === "noshow" ? `Hi ${first}, we missed you at ${biz.name} today. Would you like to pick a new time? ${location.origin}/b/${biz.slug}` : `Hi ${first}, `, intl(b.phone))}>
        <Icon name="wa" className="h-3.5 w-3.5" />WhatsApp
      </a>
    </div>
  );
}

export function BookingRow({ b, showDate, now }) {
  const [biz] = useBiz();
  const svc = biz.services.find((s) => s.id === b.serviceId);
  const staff = biz.staff.find((p) => p.id === b.staffId);
  const live = now != null && b.status === "booked" && b.start <= now && now < b.end;
  return (
    <li className={`group relative flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:gap-5 ${b.status === "cancelled" ? "opacity-60" : ""} ${live ? "bg-accent-soft/50" : "hover:bg-paper/60"}`}>
      <span className="num w-20 shrink-0">
        {showDate && <span className="block text-xs text-ink/50">{showDate}</span>}
        <span className="block font-serif text-lg leading-tight">{hhmm(b.start).replace(/ (am|pm)/, "")}<span className="ml-0.5 font-sans text-xs text-ink/50">{hhmm(b.start).slice(-2)}</span></span>
        {live ? <span className="text-xs font-medium text-accent">Happening now</span> : <span className="block text-xs text-ink/45">{b.end - b.start} min</span>}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={b.name} />
        <span className="min-w-0">
          <span className="flex items-center gap-2 font-medium">
            <span className="truncate">{b.name}</span>
            {b.online && <span className="shrink-0 rounded-full border border-accent/30 px-1.5 py-px text-[10px] font-medium text-accent">Booked online</span>}
          </span>
          <span className="block truncate text-sm text-ink/55">{svc?.name || "Removed service"} · {staff?.name || "Removed"}</span>
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-3 sm:justify-end">
        <Pill status={b.status} />
        <StatusActions b={b} />
      </span>
    </li>
  );
}
