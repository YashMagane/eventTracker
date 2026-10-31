import { toLondonDate, toLondonTime } from "../dates";
import {
  eventAffectsDrive,
  isCancelledOrPostponed,
  normalizeEventName,
} from "../status";
import type { VenueEvent } from "../types";

const SOURCE = "https://www.ovoarena.co.uk/events";

type JsonLd = Record<string, unknown>;

function extractJsonLdBlocks(html: string): unknown[] {
  const blocks: unknown[] = [];
  for (const match of html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    const raw = match[1].trim();
    if (!raw) continue;
    try {
      blocks.push(JSON.parse(raw));
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return blocks;
}

function flattenEvents(node: unknown, out: JsonLd[] = []): JsonLd[] {
  if (Array.isArray(node)) {
    for (const item of node) flattenEvents(item, out);
    return out;
  }
  if (node && typeof node === "object") {
    const obj = node as JsonLd;
    const type = obj["@type"];
    if (type === "Event" || (Array.isArray(type) && type.includes("Event"))) {
      out.push(obj);
    }
    for (const value of Object.values(obj)) {
      if (value && typeof value === "object") flattenEvents(value, out);
    }
  }
  return out;
}

/** Parse OVO Arena What's On page via JSON-LD Event blocks. */
export function parseArenaHtml(html: string): VenueEvent[] {
  const events: VenueEvent[] = [];

  for (const block of extractJsonLdBlocks(html)) {
    for (const item of flattenEvents(block)) {
      const rawName = String(item.name ?? "").trim();
      if (!rawName || isCancelledOrPostponed(rawName)) continue;
      const name = normalizeEventName(rawName);
      if (!name) continue;

      const startRaw = item.startDate;
      if (typeof startRaw !== "string" || !startRaw) continue;

      const date = toLondonDate(startRaw);
      const startTime = toLondonTime(startRaw);

      events.push({
        venueId: "arena",
        name,
        date,
        startTime,
        affectsDrive: eventAffectsDrive("arena", name, startTime),
        sourceUrl:
          typeof item.url === "string" ? item.url : SOURCE,
      });
    }
  }

  return events;
}

export async function fetchArenaEvents(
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
    throw new Error(`Arena listing returned ${response.status}`);
  }

  const html = await response.text();
  if (!/OVO Arena/i.test(html) && !/application\/ld\+json/i.test(html)) {
    throw new Error("Unexpected arena page content");
  }

  const events = parseArenaHtml(html);
  if (
    events.length === 0 &&
    /application\/ld\+json/i.test(html) &&
    !/"@type"\s*:\s*"Event"/i.test(html)
  ) {
    // Page loaded but has no Event JSON-LD; could be a quiet calendar.
    return [];
  }
  if (events.length === 0 && /"@type"\s*:\s*"Event"/i.test(html)) {
    throw new Error("Arena parser found Event JSON-LD but extracted nothing");
  }
  return events;
}
