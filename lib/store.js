import { MongoClient } from "mongodb";
import { BUSINESSES, seed, today } from "./book";

// MongoDB when MONGODB_URI is set, otherwise in-memory (resets on server restart).
// shortcut: read-modify-write without locking, fine for a demo; use a unique index on (staffId, date, start) for a real client.
const g = globalThis;
let col;
async function collection() {
  if (!process.env.MONGODB_URI) return null;
  g._mongo ??= new MongoClient(process.env.MONGODB_URI).connect();
  col ??= (await g._mongo).db("bookeasy").collection("businesses");
  return col;
}

export async function load(slug) {
  if (!BUSINESSES[slug]) return null;
  const c = await collection();
  g._biz ??= {};
  let b = c ? await c.findOne({ _id: slug }) : g._biz[slug];
  if (!b || b.date !== today()) await save((b = seed(slug))); // new day = fresh demo data
  return b;
}

export async function save(b) {
  const c = await collection();
  if (c) await c.replaceOne({ _id: b._id }, b, { upsert: true });
  else g._biz[b._id] = b;
}
