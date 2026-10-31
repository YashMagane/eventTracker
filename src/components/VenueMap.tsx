"use client";

import dynamic from "next/dynamic";
import type { VenueResult } from "@/lib/types";

const WembleyLeafletMap = dynamic(
  () =>
    import("./WembleyLeafletMap").then((mod) => mod.WembleyLeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-mist text-sm text-ink-soft">
        Loading the park map...
      </div>
    ),
  },
);

export function VenueMap({
  venues,
  today,
}: {
  venues: VenueResult[];
  today: string;
}) {
  return (
    <section
      aria-label="Wembley venues map"
      className="overflow-hidden rounded-[1.5rem] border border-pitch/15 bg-chalk/70"
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[5/4]">
        <WembleyLeafletMap venues={venues} today={today} />
      </div>
      <div className="space-y-2 border-t border-pitch/10 px-3 py-3 text-[11px] leading-snug text-ink-soft">
        <p>
          <span className="font-semibold text-ink">Stadium</span> decides
          parking. Arena and Boxpark are just nearby.
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-pitch text-[9px] font-bold text-white">
              OK
            </span>
            Clear
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-alert text-xs font-bold text-white">
              !
            </span>
            Stadium event
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-fyi text-xs font-bold text-white">
              i
            </span>
            Nearby
          </span>
          <span className="ml-auto text-[10px]">Pinch / drag</span>
        </div>
      </div>
    </section>
  );
}
