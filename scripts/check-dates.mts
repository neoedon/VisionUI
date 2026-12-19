import assert from "node:assert/strict";
import { asUTC, available, includesDay, isDay, isTime, monthRows, overlaps, selectRange, shiftDays, shiftMonths, shiftTime, validInterval, weekStart } from "../src/lib/civil-date.ts";

const endpoint = (time: string, date = "2028-02-29") => ({ time, date });
const session = { start: endpoint("09:00"), end: endpoint("10:30") };
assert(validInterval(session));
for (const end of ["09:00", "08:00", "24:00", "9:30", ""]) assert(!validInterval({ ...session, end: endpoint(end) }));
for (const [start, end, expected] of [
  ["08:00", "09:00", false], ["10:30", "11:00", false], ["08:59", "09:01", true],
  ["10:29", "11:00", true], ["07:00", "11:00", true], ["09:15", "09:30", true],
] as const) {
  const candidate = { start: endpoint(start), end: endpoint(end) };
  assert.equal(overlaps(session, candidate), expected);
  assert.equal(overlaps(candidate, session), expected);
}
const overnight = { start: endpoint("23:45", "2028-02-28"), end: endpoint("00:00", "2028-03-01") };
assert(validInterval(overnight));
assert(overlaps(overnight, session));
assert(includesDay(overnight, "2028-02-28"));
assert(includesDay(overnight, "2028-02-29"));
assert(!includesDay(overnight, "2028-03-01"));
assert(includesDay({ ...overnight, end: endpoint("00:01", "2028-03-01") }, "2028-03-01"));
assert(!validInterval({ ...overnight, end: endpoint("00:01", "2028-02-30") }));
assert(!includesDay(overnight, "2028-02-30"));
assert(!includesDay({ ...session, end: endpoint("08:00") }, "2028-02-29"));

assert.equal(isDay("2027-02-29"), false);
assert.equal(isDay("1900-02-29"), false);
assert.equal(isDay("2000-02-29"), true);
assert.equal(isDay("2028-11-31"), false);
assert.equal(isDay("2028-01-01T00:00:00Z"), false);
assert.equal(isTime("24:00"), false);
assert.equal(isTime("09:75"), false);
assert.equal(isTime("23:59"), true);
assert.equal(shiftTime("23:45", 30), "00:15");
assert.equal(shiftTime("00:00", -15), "23:45");
assert.equal(shiftMonths("2028-01-31", 1), "2028-02-29");
assert.equal(shiftMonths("2028-02-29", 12), "2029-02-28");
assert.equal(shiftMonths("2028-03-31", -1), "2028-02-29");
assert.equal(shiftDays("2028-03-12", 1), "2028-03-13");
assert.equal(shiftDays("2028-11-05", -1), "2028-11-04");
assert.equal(weekStart("2028-01-01", 1), "2027-12-27");
assert.equal(shiftDays("9999-12-31", 1), "9999-12-31");
assert.equal(shiftDays("0001-01-01", -1), "0001-01-01");
const limits = { min: "2028-02-01", max: "2028-03-31", unavailable: (day:string) => day === "2028-02-29" };
assert.equal(available("2028-04-01", limits), false);
const pending = { start: "2028-03-03", end: "" };
assert.equal(selectRange(pending, "2028-02-28", limits), null);
assert.deepEqual(selectRange(pending, "2028-03-01", limits), { start: "2028-03-01", end: "2028-03-03" });
assert.deepEqual(selectRange(pending, pending.start, limits), { start: pending.start, end: pending.start });
let periods = 0;
for (const year of [1900, 1999, 2000, 2027, 2028, 2100]) {
  for (let m = 1; m <= 12; m++) {
    const first = year + "-" + String(m).padStart(2,"0") + "-01";
    for (let start = 0; start < 7; start++) {
      for (const fixed of [false, true]) {
        const rows = monthRows(first, start, fixed);
        assert.ok(fixed ? rows.length === 6 : rows.length >= 4 && rows.length <= 6);
        const days = rows.flat().filter(Boolean);
        assert.equal(days[0], first);
        assert.equal(asUTC(days.at(-1)!).getUTCDate(), new Date(Date.UTC(year, m, 0)).getUTCDate());
        assert.equal(rows[0].indexOf(first), (asUTC(first).getUTCDay() - start + 7) % 7);
        assert.ok(days.every((d, index) => d === shiftDays(first, index)));
        periods++;
      }
    }
  }
}
console.log(periods, "month layouts, civil days, leap dates, limits, blocked spans, time increments, overlap and midnight boundaries passed.");
