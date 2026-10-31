import { describe, expect, it } from "vitest";
import {
  buildPayload,
  driveStatusForEvents,
  eventAffectsDrive,
  normalizeEventName,
} from "./status";
import type { VenueEvent, VenueResult } from "./types";

function event(
  partial: Partial<VenueEvent> & Pick<VenueEvent, "venueId" | "name" | "date">,
): VenueEvent {
  const startTime = partial.startTime ?? null;
  return {
    startTime,
    affectsDrive:
      partial.affectsDrive ??
      eventAffectsDrive(partial.venueId, partial.name, startTime),
    ...partial,
  };
}

describe("drive rules", () => {
  it("only treats stadium events as the parking / drive decision", () => {
    expect(eventAffectsDrive("stadium", "England v Croatia", "19:45")).toBe(
      true,
    );
    expect(eventAffectsDrive("arena", "Tamer Hosny", "18:00")).toBe(false);
    expect(eventAffectsDrive("arena", "Family Show", "10:00")).toBe(false);
    expect(
      eventAffectsDrive("boxpark", "ENGLAND FANPARK: ENGLAND V CROATIA", "11:00"),
    ).toBe(false);
    expect(eventAffectsDrive("boxpark", "Live Screening", "12:30")).toBe(
      false,
    );
  });

  it("drops cancelled titles and strips away-supporter suffixes", () => {
    expect(normalizeEventName("CANCELLED - Comedy Night")).toBeNull();
    expect(normalizeEventName("England v Ukraine - Away Supporters")).toBe(
      "England v Ukraine",
    );
  });
});

describe("buildPayload", () => {
  it("stays clear when Arena or Boxpark have events but the stadium does not", () => {
    const venues: VenueResult[] = [
      {
        venueId: "stadium",
        label: "Wembley Stadium",
        status: "clear",
        events: [],
      },
      {
        venueId: "arena",
        label: "OVO Arena",
        status: "clear",
        events: [
          event({
            venueId: "arena",
            name: "Tamer Hosny",
            date: "2026-10-31",
            startTime: "18:00",
          }),
        ],
      },
      {
        venueId: "boxpark",
        label: "Boxpark",
        status: "clear",
        events: [
          event({
            venueId: "boxpark",
            name: "Chelsea vs Man United Live Screening",
            date: "2026-10-31",
            startTime: "12:30",
          }),
        ],
      },
    ];

    const payload = buildPayload(
      venues,
      new Date("2026-10-31T08:00:00+00:00"),
    );
    expect(payload.driveStatus).toBe("clear");
    expect(payload.driveMessage).toBe("Fine to drive in");
    expect(payload.venues.find((v) => v.venueId === "arena")?.status).toBe(
      "event",
    );
    expect(payload.venues.find((v) => v.venueId === "boxpark")?.status).toBe(
      "event",
    );
  });

  it("only treats a failed stadium check as unknown for driving", () => {
    const venues: VenueResult[] = [
      {
        venueId: "stadium",
        label: "Wembley Stadium",
        status: "unknown",
        events: [],
        error: "network down",
      },
      {
        venueId: "arena",
        label: "OVO Arena",
        status: "clear",
        events: [],
      },
      {
        venueId: "boxpark",
        label: "Boxpark",
        status: "clear",
        events: [],
      },
    ];

    const payload = buildPayload(
      venues,
      new Date("2026-10-31T08:00:00+00:00"),
    );
    expect(payload.driveStatus).toBe("unknown");
    expect(payload.driveMessage).toMatch(/stadium/i);
  });

  it("stays clear if only Arena fails to load", () => {
    const venues: VenueResult[] = [
      {
        venueId: "stadium",
        label: "Wembley Stadium",
        status: "clear",
        events: [],
      },
      {
        venueId: "arena",
        label: "OVO Arena",
        status: "unknown",
        events: [],
        error: "timeout",
      },
      {
        venueId: "boxpark",
        label: "Boxpark",
        status: "clear",
        events: [],
      },
    ];

    const payload = buildPayload(
      venues,
      new Date("2026-10-31T08:00:00+00:00"),
    );
    expect(payload.driveStatus).toBe("clear");
  });

  it("marks the day busy when a stadium match is on", () => {
    const events = [
      event({
        venueId: "stadium",
        name: "England v Croatia",
        date: "2026-11-12",
        startTime: "19:45",
      }),
    ];
    expect(driveStatusForEvents(events, "2026-11-12", false)).toBe("busy");
  });
});
