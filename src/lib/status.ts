import { addDays, formatWeekdayLabel, londonToday } from "./dates";
import type {
  DaySummary,
  DriveStatus,
  EventsPayload,
  VenueEvent,
  VenueId,
  VenueResult,
  VenueStatus,
} from "./types";

export const VENUE_LABELS: Record<VenueId, string> = {
  stadium: "Wembley Stadium",
  arena: "OVO Arena",
  boxpark: "Boxpark",
};

const CANCELLED_RE = /\b(cancelled|canceled|postponed)\b/i;
const AWAY_SUPPORTERS_RE = /\s*[-–—]\s*away supporters\s*$/i;

/** Drop cancelled/postponed listings and fold away-supporter duplicates. */
export function normalizeEventName(name: string): string | null {
  const trimmed = name.replace(/\s+/g, " ").trim();
  if (!trimmed || CANCELLED_RE.test(trimmed)) return null;
  return trimmed.replace(AWAY_SUPPORTERS_RE, "").trim();
}

export function isCancelledOrPostponed(name: string): boolean {
  return CANCELLED_RE.test(name);
}

/**
 * Only Wembley Stadium blocks parking / the drive decision.
 * Arena and Boxpark stay visible as useful context.
 */
export function eventAffectsDrive(
  venueId: VenueId,
  _name?: string,
  _startTime?: string | null,
): boolean {
  return venueId === "stadium";
}

export function dedupeEvents(events: VenueEvent[]): VenueEvent[] {
  const seen = new Set<string>();
  const result: VenueEvent[] = [];
  for (const event of events) {
    const key = `${event.venueId}|${event.date}|${event.name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(event);
  }
  return result.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99");
  });
}

export function venueStatusForDay(
  events: VenueEvent[],
  date: string,
  fetchFailed: boolean,
): VenueStatus {
  if (fetchFailed) return "unknown";
  const todays = events.filter((e) => e.date === date);
  return todays.length > 0 ? "event" : "clear";
}

export function driveStatusForEvents(
  events: VenueEvent[],
  date: string,
  stadiumUnknown: boolean,
): DriveStatus {
  const todays = events.filter((e) => e.date === date);
  if (todays.some((e) => e.affectsDrive)) return "busy";
  if (stadiumUnknown) return "unknown";
  return "clear";
}

export function driveMessage(
  status: DriveStatus,
  events: VenueEvent[],
  date: string,
): string {
  if (status === "clear") return "Fine to drive in";
  if (status === "unknown") return "Couldn't check the stadium";

  const stadiumEvents = events.filter(
    (e) => e.date === date && e.venueId === "stadium",
  );
  if (stadiumEvents.length === 0) {
    return "Stadium event. Parking will be rough";
  }
  const names = stadiumEvents.map((e) => e.name).slice(0, 2);
  const more = stadiumEvents.length > 2 ? ` +${stadiumEvents.length - 2}` : "";
  return `Stadium on: ${names.join(", ")}${more}`;
}

export function buildPayload(
  venueResults: VenueResult[],
  now = new Date(),
): EventsPayload {
  const today = londonToday(now);
  const allEvents = dedupeEvents(venueResults.flatMap((v) => v.events));
  const stadiumUnknown = venueResults.some(
    (v) => v.venueId === "stadium" && v.status === "unknown",
  );
  const drive = driveStatusForEvents(allEvents, today, stadiumUnknown);

  const week: DaySummary[] = [];
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(today, i);
    const dayEvents = allEvents.filter((e) => e.date === date);
    week.push({
      date,
      label: formatWeekdayLabel(date, today),
      driveStatus: driveStatusForEvents(
        dayEvents,
        date,
        i === 0 && stadiumUnknown,
      ),
      events: dayEvents,
    });
  }

  const venues = venueResults.map((venue) => ({
    ...venue,
    status:
      venue.status === "unknown"
        ? ("unknown" as const)
        : venueStatusForDay(venue.events, today, false),
    events: venue.events.filter(
      (e) => e.date >= today && e.date <= addDays(today, 6),
    ),
  }));

  const checkedAt = now.toISOString();
  const checkedAtLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  return {
    checkedAt,
    checkedAtLabel,
    today,
    driveStatus: drive,
    driveMessage: driveMessage(drive, allEvents, today),
    venues,
    week,
  };
}
