import type { VenueId } from "../types";

export const VENUE_COORDS: Record<
  VenueId,
  { lat: number; lng: number; shortLabel: string }
> = {
  stadium: {
    lat: 51.5559,
    lng: -0.2796,
    shortLabel: "Stadium",
  },
  arena: {
    lat: 51.5582,
    lng: -0.2827,
    shortLabel: "Arena",
  },
  // Boxpark Wembley: Olympic Way, just south of Fulton Rd
  boxpark: {
    lat: 51.55955,
    lng: -0.27935,
    shortLabel: "Boxpark",
  },
};

/** Centered so Stadium, Arena, and Boxpark all sit in view. */
export const WEMBLEY_MAP_CENTER = {
  lat: 51.5578,
  lng: -0.2808,
} as const;

export const WEMBLEY_MAP_ZOOM = 16;
