import { buildPayload, VENUE_LABELS } from "../status";
import type { EventsPayload, VenueEvent, VenueId, VenueResult } from "../types";
import { fetchArenaEvents } from "./arena";
import { fetchBoxparkEvents } from "./boxpark";
import { fetchStadiumEvents } from "./stadium";

async function loadVenue(
  venueId: VenueId,
  loader: () => Promise<VenueEvent[]>,
): Promise<VenueResult> {
  try {
    const events = await loader();
    return {
      venueId,
      label: VENUE_LABELS[venueId],
      status: "clear", // finalized in buildPayload for today
      events,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load venue events";
    return {
      venueId,
      label: VENUE_LABELS[venueId],
      status: "unknown",
      events: [],
      error: message,
    };
  }
}

export async function loadAllEvents(
  fetchImpl: typeof fetch = fetch,
  now = new Date(),
): Promise<EventsPayload> {
  const [stadium, arena, boxpark] = await Promise.all([
    loadVenue("stadium", () => fetchStadiumEvents(fetchImpl)),
    loadVenue("arena", () => fetchArenaEvents(fetchImpl)),
    loadVenue("boxpark", () => fetchBoxparkEvents(fetchImpl)),
  ]);

  return buildPayload([stadium, arena, boxpark], now);
}
