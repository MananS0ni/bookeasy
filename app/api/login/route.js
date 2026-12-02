import { cookies } from "next/headers";
import { BUSINESSES } from "@/lib/book";

// Demo login. A real client gets proper accounts; these defaults are public on purpose.
const PASSWORD = process.env.OWNER_PASSWORD || "demo1234";

export async function POST(req) {
  const { email, password, demo } = await req.json().catch(() => ({}));
  const slug = BUSINESSES[demo] ? demo : Object.keys(BUSINESSES).find((k) => BUSINESSES[k].email === String(email).trim().toLowerCase());
  if (!slug || (!demo && password !== PASSWORD)) return Response.json({ error: "Wrong email or password" }, { status: 401 });
  (await cookies()).set("be_owner", slug, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete("be_owner");
  return Response.json({ ok: true });
}
