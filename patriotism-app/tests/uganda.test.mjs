import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { calendarDays, initial, tabs } from "../lib/uganda-content.ts";

test("All shared content has unique stable identifiers and matching section headings", () => {
  const ids = new Set(initial.map(item => item.id));
  assert.equal(ids.size, initial.length);
  for (const tab of Object.keys(tabs)) assert(ids.has("heading-" + tab));
  for (const id of ids) assert.match(id, /^[a-z0-9-]{1,80}$/);
});

test("Published photos have files and attribution, trainers start without portraits", () => {
  const credits = JSON.parse(readFileSync(new URL("../lib/uganda-credits.json", import.meta.url)));
  for (const item of initial) {
    if (item.section === "trainers") assert.equal(item.media, "");
    if (!item.media) continue;
    assert(existsSync(new URL("../public" + item.media, import.meta.url)));
    assert(credits[item.media].author && credits[item.media].source);
  }
});

test("Fixed events repeat, movable holidays stay in the specified year", () => {
  const events = initial.filter(item => item.section === "calendar");
  const current = calendarDays(events, 2026);
  assert.equal(current.length, events.length);
  assert(current.some(x => x.date === "2026-04-03" && x.item.title === "Good Friday"));
  const next = calendarDays(events, 2027);
  assert(next.some(x => x.date === "2027-10-09" && x.item.title === "Independence Day"));
  assert(!next.some(x => x.item.title === "Good Friday"));
  const leap = [{...events[0], day:"2028-02-29", annual:true}];
  assert.equal(calendarDays(leap,2028).length,1);
  assert.equal(calendarDays(leap,2029).length,0);
});
