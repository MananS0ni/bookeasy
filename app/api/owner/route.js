import { cookies } from "next/headers";
import { seed } from "@/lib/book";
import { load, save } from "@/lib/store";

const owner = async () => load((await cookies()).get("be_owner")?.value);
const str = (v, n = 60) => String(v ?? "").trim().slice(0, n);
const int = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
const STATUSES = ["booked", "completed", "noshow", "cancelled"];

export async function GET() {
  const biz = await owner();
  return biz ? Response.json(biz) : Response.json({ error: "Login required" }, { status: 401 });
}

export async function POST(req) {
  let biz = await owner();
  if (!biz) return Response.json({ error: "Login required" }, { status: 401 });
  const { action, ...d } = await req.json().catch(() => ({}));

  if (action === "status") {
    const b = biz.bookings.find((x) => x.id === d.id);
    if (!b || !STATUSES.includes(d.status)) return Response.json({ error: "Unknown booking" }, { status: 400 });
    b.status = d.status;
  } else if (action === "services") {
    const list = (d.services || []).filter((s) => str(s.name)).map((s, i) => ({ id: str(s.id, 8) || "s" + Date.now() + i, name: str(s.name), mins: int(s.mins, 15, 480), price: int(s.price, 0, 1e6) }));
    if (!list.length) return Response.json({ error: "Keep at least one service" }, { status: 400 });
    biz.services = list;
  } else if (action === "staff") {
    const ids = new Set(biz.services.map((s) => s.id));
    const list = (d.staff || []).filter((p) => str(p.name)).map((p, i) => ({
      id: str(p.id, 16) || "p" + Date.now() + i, name: str(p.name), role: str(p.role),
      serviceIds: (p.serviceIds || []).filter((x) => ids.has(x)),
      hours: Array.from({ length: 7 }, (_, w) => { const x = p.hours?.[w]; if (!x) return null; const a = int(x[0], 0, 1440), b = int(x[1], 0, 1440); return a < b ? [a, b] : null; }),
    }));
    if (!list.length) return Response.json({ error: "Keep at least one staff member" }, { status: 400 });
    biz.staff = list;
  } else if (action === "holiday") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) return Response.json({ error: "Pick a date" }, { status: 400 });
    biz.holidays.push({ id: "h" + Date.now(), date: d.date, staffId: biz.staff.some((p) => p.id === d.staffId) ? d.staffId : null, note: str(d.note) || "Closed" });
  } else if (action === "unholiday") {
    biz.holidays = biz.holidays.filter((x) => x.id !== d.id);
  } else if (action === "reminders") {
    biz.reminders = { h24: !!d.h24, h2: !!d.h2, t24: str(d.t24, 400), t2: str(d.t2, 400) };
  } else if (action === "reset") {
    biz = seed(biz._id);
  } else return Response.json({ error: "Unknown action" }, { status: 400 });

  await save(biz);
  return Response.json(biz);
}
