import { parseHumanDate, parseHumanTime } from "../dates";
import {
  eventAffectsDrive,
  isCancelledOrPostponed,
  normalizeEventName,
} from "../status";
import type { VenueEvent } from "../types";

const SOURCE = "https://www.wembleystadium.com/events";

/**
 * Parse Wembley Stadium events listing HTML.
 * Each card looks like:
 *   <span class="small-text">12 Nov 2026</span>
 *   <span class="small-text">19:45</span>
 *   <h2>England v Croatia</h2>
 */
export function parseStadiumHtml(html: string): VenueEvent[] {
  const blocks = [
    ...html.matchAll(
      /<div class="fa-content-promo__content">([\s\S]*?)<div class="ws-event-cta-wrap">/g,
    ),
  ];

  const events: VenueEvent[] = [];

  for (const match of blocks) {
    const block = match[1];
    const texts = [...block.matchAll(/<span class="small-text">([^<]+)<\/span>/g)].map(
      (m) => m[1].trim(),
    );
    const titleMatch = block.match(/<h2>([^<]+)<\/h2>/);
    if (!titleMatch || texts.length < 1) continue;

    const rawName = titleMatch[1].trim();
    if (isCancelledOrPostponed(rawName)) continue;
    const name = normalizeEventName(rawName);
    if (!name) continue;

    const date = parseHumanDate(texts[0]);
    if (!date) continue;
    const startTime = texts[1] ? parseHumanTime(texts[1]) : null;

    events.push({
      venueId: "stadium",
      name,
      date,
      startTime,
      affectsDrive: eventAffectsDrive("stadium", name, startTime),
      sourceUrl: SOURCE,
    });
  }

  return events;
}

export async function fetchStadiumEvents(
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
    throw new Error(`Stadium listing returned ${response.status}`);
  }

  const html = await response.text();
  if (!/Wembley Stadium/i.test(html)) {
    throw new Error("Unexpected stadium page content");
  }
  return parseStadiumHtml(html);
}
