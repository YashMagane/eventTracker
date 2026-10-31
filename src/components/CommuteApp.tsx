"use client";

import { useCallback, useEffect, useState } from "react";
import { withBasePath } from "@/lib/basePath";
import type { EventsPayload } from "@/lib/types";
import { DriveBanner } from "./DriveBanner";
import { VenueMap } from "./VenueMap";
import { WeekList } from "./WeekList";

const STORAGE_KEY = "wembley-commute-last";

function eventsUrl(): string {
  return `${withBasePath("/data/events.json")}?t=${Date.now()}`;
}

export function CommuteApp() {
  const [data, setData] = useState<EventsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(eventsUrl(), { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Check failed (${response.status})`);
      }
      const payload = (await response.json()) as EventsPayload;
      setData(payload);
      setFromCache(false);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore quota / private mode failures.
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Couldn't load the event check";
      setError(message);
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setData(JSON.parse(raw) as EventsPayload);
          setFromCache(true);
        }
      } catch {
        // Ignore corrupt cache.
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!data) {
    return (
      <div className="app-shell mx-auto flex min-h-full w-full max-w-md flex-col gap-5 px-4 py-7">
        <header>
          <p className="font-display text-[2.4rem] font-bold leading-[0.95] tracking-tight text-pitch-deep">
            Wembley
          </p>
          <h1 className="mt-2 font-display text-[1.55rem] font-semibold tracking-tight">
            Can I drive in today?
          </h1>
        </header>
        <div className="rounded-[1.4rem] border border-dashed border-pitch/25 bg-chalk/70 px-4 py-16 text-center text-sm text-ink-soft">
          {error ?? "Loading listings..."}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell mx-auto flex min-h-full w-full max-w-md flex-col gap-6 px-4 pb-12 pt-7">
      <header className="space-y-3">
        <svg
          className="arch-mark"
          viewBox="0 0 220 56"
          fill="none"
          aria-hidden
        >
          <path
            d="M10 48 C40 8, 180 8, 210 48"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M78 48 V28 M142 48 V28"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
        <div>
          <p className="font-display text-[2.4rem] font-bold leading-[0.95] tracking-tight text-pitch-deep">
            Wembley
          </p>
          <h1 className="mt-2 font-display text-[1.55rem] font-semibold leading-tight text-ink">
            Can I drive in today?
          </h1>
          <p className="mt-2 max-w-[20rem] text-sm leading-relaxed text-ink-soft">
            Stadium days are the ones that kill parking. Arena and Boxpark are
            just useful to know.
          </p>
        </div>
      </header>

      <DriveBanner status={data.driveStatus} message={data.driveMessage} />
      <VenueMap venues={data.venues} today={data.today} />
      <WeekList week={data.week} />

      <footer className="mt-auto space-y-3 pt-1 text-center text-xs text-ink-soft">
        <p>
          Checked {data.checkedAtLabel}
          {fromCache ? " (saved result)" : ""}
        </p>
        <p className="leading-relaxed">
          Listings refresh about once an hour on the free host.
        </p>
        {error ? <p className="text-alert">{error}</p> : null}
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-pitch-deep px-5 text-sm font-semibold text-chalk transition hover:bg-pitch"
          disabled={loading}
        >
          {loading ? "Reloading..." : "Reload listings"}
        </button>
        <p className="leading-relaxed">
          Add to Home Screen from your browser share menu to keep this on your
          phone.
        </p>
      </footer>
    </div>
  );
}
