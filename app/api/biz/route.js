import { book, confirmText, publicView, slotsFor } from "@/lib/book";
import { load, save } from "@/lib/store";

// Public: business info, or free slots when service + staff + date are given.
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const biz = await load(q.get("b"));
  if (!biz) return Response.json({ error: "Business not found" }, { status: 404 });
  if (q.get("date")) return Response.json({ slots: slotsFor(biz, q.get("staff") || "any", q.get("service"), q.get("date")) });
  return Response.json(publicView(biz));
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const biz = await load(body.b);
  if (!biz) return Response.json({ error: "Business not found" }, { status: 404 });
  const { error, booking } = book(biz, body);
  if (error) return Response.json({ error }, { status: 409 });
  await save(biz);
  return Response.json({ booking, message: confirmText(biz, booking) });
}
