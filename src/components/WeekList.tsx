import { VENUE_LABELS } from "@/lib/status";
import type { DaySummary } from "@/lib/types";

const STATUS_DOT: Record<DaySummary["driveStatus"], string> = {
  clear: "bg-pitch",
  busy: "bg-alert",
  unknown: "bg-ink-soft",
};

export function WeekList({ week }: { week: DaySummary[] }) {
  return (
    <section aria-label="Next seven days" className="space-y-3">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-ink">
          Next 7 days
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Red days mean the stadium is on. Blue notes are nearby only.
        </p>
      </div>
      <ul className="space-y-2">
        {week.map((day) => (
          <li
            key={day.date}
            className="rounded-[1.2rem] border border-pitch/10 bg-chalk/80 px-3.5 py-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[day.driveStatus]}`}
                  aria-hidden
                />
                <p className="font-display text-base font-bold text-ink">
                  {day.label}
                </p>
              </div>
              <p className="text-xs text-ink-soft">{day.date}</p>
            </div>
            {day.events.length === 0 ? (
              <p className="mt-1.5 text-sm text-ink-soft">Nothing listed</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {day.events.map((event) => {
                  const isStadium = event.venueId === "stadium";
                  return (
                    <li
                      key={`${event.venueId}-${event.name}-${event.startTime}`}
                      className="text-sm text-ink"
                    >
                      <span
                        className={
                          isStadium
                            ? "font-semibold text-alert"
                            : "font-semibold text-fyi"
                        }
                      >
                        {VENUE_LABELS[event.venueId]}
                      </span>
                      {": "}
                      {event.name}
                      {event.startTime ? `, ${event.startTime}` : ""}
                      {isStadium ? (
                        <span className="ml-1 text-[10px] font-bold uppercase tracking-wide text-alert">
                          parking
                        </span>
                      ) : (
                        <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-fyi">
                          nearby
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
