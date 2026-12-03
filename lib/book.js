// Pure booking logic + fictional sample data. One document per business.
// Dates are IST "YYYY-MM-DD", times are minutes from midnight.
const MIN = 60000;
export const STEP = 15; // slot grid in minutes
const ist = (now) => new Date(now + 330 * MIN);
export const today = (now = Date.now()) => ist(now).toISOString().slice(0, 10);
export const nowMin = (now = Date.now()) => { const d = ist(now); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
export const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
export const weekday = (date) => new Date(date).getUTCDay(); // 0 = Sunday
export const hhmm = (m) => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "am" : "pm"}`;
export const niceDate = (date) => new Date(date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

const h = (a, b) => [a * 60, b * 60];
const SALON_HOURS = [null, h(10, 20), h(10, 20), h(10, 20), h(10, 20), h(10, 20), h(10, 21)]; // closed Sunday
const CLINIC_HOURS = [null, h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 14)];

export const BUSINESSES = {
  "glow-salon": {
    name: "Glow Salon", city: "Ahmedabad", kind: "salon", area: "Satellite Road, Ahmedabad", email: "owner@glowsalon.demo",
    services: [
      ["Haircut & blow-dry", 45, 600], ["Hair spa", 60, 1200], ["Global hair colour", 120, 3500], ["Classic facial", 60, 1500],
      ["Threading (eyebrows)", 15, 80], ["Manicure", 30, 500], ["Pedicure", 45, 700], ["Bridal trial makeup", 90, 4000],
    ],
    staff: [
      ["Anjali Mehta", "Senior stylist", [0, 1, 2, 7]], ["Riya Shah", "Stylist", [0, 1, 4, 5, 6]],
      ["Kavya Patel", "Skin & nails", [3, 4, 5, 6]], ["Sameer Khan", "Colour specialist", [0, 1, 2]],
    ],
    hours: SALON_HOURS,
  },
  "careplus-physio": {
    name: "CarePlus Physio", city: "Ahmedabad", kind: "clinic", area: "Vastrapur, Ahmedabad", email: "owner@careplus.demo",
    services: [
      ["First consultation", 45, 800], ["Follow-up session", 30, 600], ["Back & neck pain therapy", 45, 900],
      ["Sports injury rehab", 60, 1200], ["Knee & joint therapy", 45, 900], ["Post-surgery rehab", 60, 1300],
    ],
    staff: [
      ["Dr. Neha Desai (PT)", "Physiotherapist", [0, 1, 2, 4, 5]], ["Dr. Arjun Rao (PT)", "Sports physio", [0, 1, 3, 5]],
      ["Dr. Farah Sheikh (PT)", "Neuro & post-op", [0, 1, 2, 4, 5]],
    ],
    hours: CLINIC_HOURS,
  },
};

const FIRST = ["Priya", "Hetal", "Nisha", "Kruti", "Megha", "Sneha", "Pooja", "Ritu", "Fatima", "Dhara", "Jinal", "Komal", "Aarti",
  "Bhavna", "Zoya", "Rahul", "Karan", "Amit", "Vikas", "Imran", "Deepa", "Shruti", "Tanvi", "Nidhi", "Ayesha", "Mansi", "Rutvi",
  "Harsh", "Parth", "Neel", "Kinjal", "Payal", "Sakina", "Urvi", "Disha", "Mitali"];
const LAST = ["Sharma", "Shah", "Patel", "Desai", "Joshi", "Trivedi", "Mehta", "Agarwal", "Saiyed", "Modi", "Parikh", "Rana", "Vyas",
  "Soni", "Khan", "Bhatt", "Thakkar", "Chauhan", "Nair", "Qureshi", "Iyer", "Pandya", "Dave", "Gandhi", "Kapadia"];

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function seed(slug, now = Date.now()) {
  const b = BUSINESSES[slug];
  const t = today(now);
  const services = b.services.map(([name, mins, price], i) => ({ id: "s" + (i + 1), name, mins, price }));
  const staff = b.staff.map(([name, role, sv], i) => ({
    id: "p" + (i + 1), name, role, serviceIds: sv.map((j) => services[j].id),
    hours: b.hours.map((d, w) => (d && !(i === 1 && w === 2) ? [...d] : null)), // second staff member off on Tuesdays
  }));
  const biz = {
    _id: slug, slug, name: b.name, city: b.city, kind: b.kind, area: b.area, date: t, services, staff, bookings: [],
    holidays: [{ id: "h1", date: addDays(t, 9), staffId: null, note: "Closed for Diwali" }, { id: "h2", date: addDays(t, 3), staffId: staff[0].id, note: "Leave" }],
    reminders: {
      h24: true, h2: true,
      t24: "Hi {name}, a reminder of your {service} at {business} tomorrow at {time}. Reply here if you need to change it.",
      t2: "Hi {name}, see you at {business} today at {time} for your {service}. {address}",
    },
  };
  const r = rng(slug.length * 7919 + 13);
  const people = Array.from({ length: 320 }, (_, i) => ({
    name: `${FIRST[(i * 7) % FIRST.length]} ${LAST[(i * 11 + slug.length) % LAST.length]}`,
    phone: "98" + String(24000000 + i * 61379 + slug.length * 977).slice(-8), free: -99,
  }));
  for (let d = -35; d <= 6; d++) {
    const date = addDays(t, d);
    for (const p of staff) {
      if (!p.hours[weekday(date)] || biz.holidays.some((x) => x.date === date && (!x.staffId || x.staffId === p.id))) continue;
      const [open, close] = p.hours[weekday(date)];
      const busy = d === 0 ? 0.8 : d < 0 ? 0.6 : 0.45 - d * 0.05;
      for (let m = open; m < close; ) {
        const pick = p.serviceIds[Math.floor(r() * p.serviceIds.length)];
        const svc = services.find((s) => s.id === pick);
        if (m + svc.mins > close) break;
        if (r() < busy) {
          const who = Array.from({ length: 10 }, () => people[Math.floor(r() ** 1.2 * people.length)]).find((x) => x.free <= d); // lower index = more regular
          if (!who) { m += 30; continue; }
          who.free = d + 6 + Math.floor(r() * 24); // next visit 1-4 weeks later
          const past = d < 0 || (d === 0 && m + svc.mins <= nowMin(now));
          biz.bookings.push({
            id: "b" + (biz.bookings.length + 1), serviceId: svc.id, staffId: p.id, date, start: m, end: m + svc.mins, name: who.name, phone: who.phone,
            status: past ? (r() < 0.07 ? "noshow" : "completed") : r() < 0.04 ? "cancelled" : "booked", createdAt: now - (10 - d) * 864e5,
            ...(r() < 0.4 && { online: true }), // demo: a mix of online and walk-in/phone bookings
          });
          m += svc.mins;
        } else m += 60;
      }
    }
  }
  return biz;
}

const overlaps = (a, s, e) => a.status !== "cancelled" && s < a.end && a.start < e;

// Why a staff member can't take work on a date, or null.
export function dayOff(biz, staff, date) {
  if (!staff.hours[weekday(date)]) return "Not working";
  const hol = biz.holidays.find((x) => x.date === date && (!x.staffId || x.staffId === staff.id));
  return hol ? hol.note || "Blocked" : null;
}

// Free start times (minutes) for one staff member, one service, one date.
export function freeSlots(biz, staffId, serviceId, date, now = Date.now()) {
  const p = biz.staff.find((x) => x.id === staffId);
  const svc = biz.services.find((x) => x.id === serviceId);
  if (!p || !svc || !p.serviceIds.includes(svc.id) || dayOff(biz, p, date) || date < today(now)) return [];
  const [open, close] = p.hours[weekday(date)];
  const after = date === today(now) ? nowMin(now) + 30 : 0; // no booking less than 30 min ahead
  const mine = biz.bookings.filter((b) => b.staffId === p.id && b.date === date);
  const out = [];
  for (let m = open; m + svc.mins <= close; m += STEP) if (m >= after && !mine.some((b) => overlaps(b, m, m + svc.mins))) out.push(m);
  return out;
}

// Slots for "any staff": start time -> first free staff id.
export function slotsFor(biz, staffId, serviceId, date, now = Date.now()) {
  const ids = staffId === "any" ? biz.staff.filter((p) => p.serviceIds.includes(serviceId)).map((p) => p.id) : [staffId];
  const map = new Map();
  for (const id of ids) for (const m of freeSlots(biz, id, serviceId, date, now)) if (!map.has(m)) map.set(m, id);
  return [...map].sort((a, b) => a[0] - b[0]);
}

// Customer booking. Returns { error } or { booking } (and mutates biz).
export function book(biz, body, now = Date.now()) {
  const name = String(body.name || "").trim().slice(0, 60);
  const phone = String(body.phone || "").replace(/\D/g, "").replace(/^0/, "");
  const start = Number(body.start);
  if (!name) return { error: "Please enter your name" };
  if (!/^\d{10,13}$/.test(phone)) return { error: "Please enter a valid mobile number" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date || "")) return { error: "Please pick a date" };
  const slot = slotsFor(biz, body.staffId || "any", body.serviceId, body.date, now).find(([m]) => m === start);
  if (!slot) return { error: "Sorry, that slot was just taken. Please pick another time." };
  const svc = biz.services.find((s) => s.id === body.serviceId);
  const n = Math.max(0, ...biz.bookings.map((b) => Number(b.id.slice(1)))) + 1;
  const booking = { id: "b" + n, serviceId: svc.id, staffId: slot[1], date: body.date, start, end: start + svc.mins, name, phone, status: "booked", createdAt: now, online: true };
  biz.bookings.push(booking);
  return { booking };
}

export const fill = (tpl, biz, b) => tpl
  .replaceAll("{name}", b.name.split(" ")[0])
  .replaceAll("{service}", biz.services.find((s) => s.id === b.serviceId)?.name || "appointment")
  .replaceAll("{staff}", biz.staff.find((s) => s.id === b.staffId)?.name || "")
  .replaceAll("{business}", biz.name)
  .replaceAll("{date}", niceDate(b.date))
  .replaceAll("{time}", hhmm(b.start))
  .replaceAll("{address}", biz.area);

export const confirmText = (biz, b) => fill("Hi {name}, your {service} with {staff} at {business} is confirmed for {date}, {time}. Address: {address}. Booking ref " + b.id.toUpperCase() + ".", biz, b);

// Public view for the booking page: no customer data.
export const publicView = (biz) => ({
  slug: biz.slug, name: biz.name, city: biz.city, kind: biz.kind, area: biz.area, services: biz.services,
  staff: biz.staff.map(({ id, name, role, serviceIds }) => ({ id, name, role, serviceIds })),
});
