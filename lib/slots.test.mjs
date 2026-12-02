import { test } from "node:test";
import assert from "node:assert/strict";
import { seed, slotsFor, book, freeSlots, addDays, today, hhmm } from "./book.js";

const now = Date.parse("2026-12-02T04:30:00Z"); // Wed 10:00 IST

test("no double booking", () => {
  const biz = seed("glow-salon", now);
  const date = addDays(today(now), 1);
  const [start, staffId] = slotsFor(biz, "p1", "s1", date, now)[0];
  const body = { serviceId: "s1", staffId, date, start, name: "Test", phone: "9876543210" };
  assert.ok(book(biz, body, now).booking);
  assert.match(book(biz, { ...body, name: "Other" }, now).error, /taken/);
  assert.ok(!freeSlots(biz, "p1", "s1", date, now).some((m) => m > start - 45 && m < start + 45));
});

test("holidays, days off and past times have no slots", () => {
  const biz = seed("glow-salon", now);
  assert.equal(slotsFor(biz, "any", "s1", addDays(today(now), 9), now).length, 0); // business holiday
  assert.equal(freeSlots(biz, "p1", "s1", addDays(today(now), 4), now).length, 0); // Sunday
  assert.ok(slotsFor(biz, "any", "s1", today(now), now).every(([m]) => m >= 630));
  assert.equal(slotsFor(biz, "any", "s1", addDays(today(now), -1), now).length, 0);
});

test("validation", () => {
  const biz = seed("careplus-physio", now);
  assert.match(book(biz, { name: "", phone: "1" }, now).error, /name/);
  assert.match(book(biz, { name: "A", phone: "12" }, now).error, /mobile/);
  assert.equal(hhmm(0), "12:00 am"); assert.equal(hhmm(750), "12:30 pm"); assert.equal(hhmm(1050), "5:30 pm");
});
