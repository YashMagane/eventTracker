"use client";

import { useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  VENUE_COORDS,
  WEMBLEY_MAP_CENTER,
  WEMBLEY_MAP_ZOOM,
} from "@/lib/venues/locations";
import type { VenueEvent, VenueResult } from "@/lib/types";

type PinTone = "clear" | "event" | "unknown";

function pinTone(
  venue: VenueResult,
  todayEvents: VenueEvent[],
): PinTone {
  if (venue.status === "unknown") return "unknown";
  if (todayEvents.length > 0) return "event";
  return "clear";
}

function pinDetail(venue: VenueResult, todayEvents: VenueEvent[]): string {
  if (venue.status === "unknown") {
    return venue.error ? "Couldn't check" : "Unknown";
  }
  if (todayEvents.length === 0) return "Clear today";
  const first = todayEvents[0];
  const more =
    todayEvents.length > 1 ? ` (+${todayEvents.length - 1} more)` : "";
  return first.startTime
    ? `${first.name}, ${first.startTime}${more}`
    : `${first.name}${more}`;
}

function makeIcon(
  tone: PinTone,
  label: string,
  isStadium: boolean,
) {
  const size = isStadium ? 42 : 34;
  const colors =
    tone === "clear"
      ? { bg: "#0f6b45", fg: "#ffffff", ring: "#b7dfc8" }
      : tone === "unknown"
        ? { bg: "#3d5347", fg: "#ffffff", ring: "#c5d0c9" }
        : isStadium
          ? { bg: "#c0392b", fg: "#ffffff", ring: "#f0c7c2" }
          : { bg: "#2f5f8a", fg: "#ffffff", ring: "#c5d8ea" };

  const badge =
    tone === "clear" ? "OK" : tone === "unknown" ? "?" : isStadium ? "!" : "i";

  return L.divIcon({
    className: "wembley-venue-marker",
    iconSize: [size + 8, size + 22],
    iconAnchor: [(size + 8) / 2, size + 20],
    popupAnchor: [0, -(size + 14)],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 6px rgba(20,36,28,.25));">
        <div style="
          width:${size}px;height:${size}px;border-radius:999px;
          background:${colors.bg};color:${colors.fg};
          display:flex;align-items:center;justify-content:center;
          font:700 ${tone === "clear" ? "11px" : "16px"}/1 "IBM Plex Sans",system-ui,sans-serif;
          border:3px solid ${colors.ring};
          letter-spacing:0.02em;
        ">${badge}</div>
        <div style="
          margin-top:3px;padding:2px 7px;border-radius:999px;
          background:rgba(244,247,244,.96);color:#14241c;
          font:600 10px/1.2 "IBM Plex Sans",system-ui,sans-serif;white-space:nowrap;
          border:1px solid rgba(15,107,69,.12);
        ">${label}</div>
      </div>
    `,
  });
}

function FitVenues() {
  const map = useMap();
  useEffect(() => {
    const bounds = L.latLngBounds(
      Object.values(VENUE_COORDS).map((c) => [c.lat, c.lng] as [number, number]),
    );

    const settle = () => {
      map.invalidateSize();
      map.fitBounds(bounds.pad(0.55), { animate: false, maxZoom: 17 });
    };

    settle();
    const t1 = window.setTimeout(settle, 50);
    const t2 = window.setTimeout(settle, 250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [map]);
  return null;
}

export function WembleyLeafletMap({
  venues,
  today,
}: {
  venues: VenueResult[];
  today: string;
}) {
  const markers = useMemo(
    () =>
      venues.map((venue) => {
        const todayEvents = venue.events.filter((e) => e.date === today);
        const tone = pinTone(venue, todayEvents);
        const coords = VENUE_COORDS[venue.venueId];
        return {
          venue,
          todayEvents,
          tone,
          coords,
          icon: makeIcon(tone, coords.shortLabel, venue.venueId === "stadium"),
          detail: pinDetail(venue, todayEvents),
        };
      }),
    [venues, today],
  );

  return (
    <MapContainer
      center={[WEMBLEY_MAP_CENTER.lat, WEMBLEY_MAP_CENTER.lng]}
      zoom={WEMBLEY_MAP_ZOOM}
      className="h-full w-full"
      scrollWheelZoom={false}
      touchZoom
      dragging
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitVenues />
      {markers.map(({ venue, coords, icon, detail, todayEvents, tone }) => (
        <Marker
          key={venue.venueId}
          position={[coords.lat, coords.lng]}
          icon={icon}
        >
          <Popup>
            <div className="min-w-[10rem]">
              <p className="m-0 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                {venue.label}
                {venue.venueId === "stadium" ? " (parking)" : " (nearby)"}
              </p>
              <p className="m-0 mt-1 text-sm font-semibold text-ink">
                {detail}
              </p>
              {tone === "event" ? (
                <ul className="mb-0 mt-2 list-disc pl-4 text-xs text-ink-soft">
                  {todayEvents.map((event) => (
                    <li key={`${event.name}-${event.startTime}`}>
                      {event.name}
                      {event.startTime ? `, ${event.startTime}` : ""}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
