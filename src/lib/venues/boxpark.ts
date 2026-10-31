import {
  eventAffectsDrive,
  isCancelledOrPostponed,
  normalizeEventName,
} from "../status";
import type { VenueEvent } from "../types";

const SOURCE =
  "https://www.eventbrite.com/o/boxpark-wembley-18092373249";

interface EventbriteListing {
  name?: string;
  start_date?: string;
  start_time?: string;
  end_date?: string;
  end_time?: string;
  is_cancelled?: boolean;
  url?: string;
  eventbrite_event_id?: string;
}

function walkForListings(node: unknown, out: EventbriteListing[] = []): EventbriteListing[] {
  if (Array.isArray(node)) {
    for (const item of node) walkForListings(item, out);
    return out;
  }
  if (node && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (
      typeof obj.name === "string" &&
      typeof obj.start_date === "string" &&
      ("eventbrite_event_id" in obj || "eid" in obj)
    ) {
      out.push(obj as EventbriteListing);
    }
    for (const value of Object.values(obj)) {
      if (value && typeof value === "object") walkForListings(value, out);
    }
  }
  return out;
}

function toHhMm(time: string | undefined): string | null {
  if (!time) return null;
  const match = time.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return null;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

/** Parse Eventbrite organizer page `__NEXT_DATA__` for Boxpark Wembley. */
export function parseEventbriteHtml(html: string): VenueEvent[] {
  const match = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/,
  );
  if (!match) {
    throw new Error("Eventbrite page missing __NEXT_DATA__");
  }

  let data: unknown;
  try {
    data = JSON.parse(match[1]);
  } catch {
    throw new Error("Eventbrite __NEXT_DATA__ was not valid JSON");
  }

  const listings = walkForListings(data);
  const events: VenueEvent[] = [];

  for (const listing of listings) {
    if (listing.is_cancelled) continue;
    const rawName = (listing.name ?? "").trim();
    if (!rawName || isCancelledOrPostponed(rawName)) continue;
    const name = normalizeEventName(rawName);
    if (!name) continue;
    if (!listing.start_date) continue;

    const startTime = toHhMm(listing.start_time);
    events.push({
      venueId: "boxpark",
      name,
      date: listing.start_date,
      startTime,
      affectsDrive: eventAffectsDrive("boxpark", name, startTime),
      sourceUrl: listing.url ?? SOURCE,
    });
  }

  return events;
}

export async function fetchBoxparkEvents(
  fetchImpl: typeof fetch = fetch,
): Promise<VenueEvent[]> {
  const response = await fetchImpl(SOURCE, {
    headers: {
      "User-Agent":
        "WembleyCommuteCheck/1.0 (+https://github.com/local/event-tracker)",
      Accept: "text/html",
    },
  });

  if (!response.ok) {
    throw new Error(`Boxpark Eventbrite listing returned ${response.status}`);
  }

  const html = await response.text();
  if (!/Boxpark Wembley/i.test(html)) {
    throw new Error("Unexpected Boxpark Eventbrite page content");
  }

  return parseEventbriteHtml(html);
}
