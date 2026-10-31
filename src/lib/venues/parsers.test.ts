import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseArenaHtml } from "./arena";
import { parseEventbriteHtml } from "./boxpark";
import { parseStadiumHtml } from "./stadium";

const dir = dirname(fileURLToPath(import.meta.url));

function fixture(name: string): string {
  return readFileSync(join(dir, "__fixtures__", name), "utf8");
}

describe("stadium parser", () => {
  it("reads dates, times, and folds away-supporter duplicates by name", () => {
    const events = parseStadiumHtml(fixture("stadium.html"));
    expect(events.map((e) => e.name)).toEqual([
      "England v Croatia",
      "England v Ukraine",
      "England v Ukraine",
      "Sam Fender",
    ]);
    expect(events[0]).toMatchObject({
      date: "2026-11-12",
      startTime: "19:45",
      affectsDrive: true,
    });
    expect(events[3].startTime).toBeNull();
  });
});

describe("arena parser", () => {
  it("reads JSON-LD events and skips cancelled or postponed shows", () => {
    const events = parseArenaHtml(fixture("arena.html"));
    expect(events.map((e) => e.name)).toEqual([
      "Tamer Hosny",
      "Afternoon Family Show",
    ]);
    expect(events[0]).toMatchObject({
      date: "2026-10-31",
      startTime: "18:00",
      affectsDrive: false,
    });
    expect(events[1]).toMatchObject({
      date: "2026-11-07",
      startTime: "10:00",
      affectsDrive: false,
    });
  });
});

describe("boxpark / Eventbrite parser", () => {
  it("reads listings as FYI context without flipping the drive decision", () => {
    const events = parseEventbriteHtml(fixture("eventbrite.html"));
    expect(events.map((e) => e.name)).toEqual([
      "Chelsea vs Man United Live Screening",
      "BIG FAT QUIZBOX",
      "ENGLAND FANPARK: ENGLAND V CROATIA",
    ]);
    expect(events.every((e) => e.affectsDrive === false)).toBe(true);
  });

  it("fails clearly when __NEXT_DATA__ is missing", () => {
    expect(() => parseEventbriteHtml("<html>Boxpark Wembley</html>")).toThrow(
      /__NEXT_DATA__/,
    );
  });
});
