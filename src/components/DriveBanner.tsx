import type { DriveStatus } from "@/lib/types";

const STYLES: Record<DriveStatus, string> = {
  clear: "bg-pitch text-chalk",
  busy: "bg-alert text-white",
  unknown: "bg-ink-soft text-chalk",
};

const HINTS: Record<DriveStatus, string> = {
  clear: "No stadium event today, so parking should be okay.",
  busy: "No permit parking around the stadium today.",
  unknown: "Try reload, or check the stadium listing.",
};

export function DriveBanner({
  status,
  message,
}: {
  status: DriveStatus;
  message: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.4rem] px-5 py-5 ${STYLES[status]}`}
      role="status"
      aria-live="polite"
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-40 rounded-[100%] bg-white/10"
        aria-hidden
      />
      <p className="font-display text-[1.5rem] font-bold leading-[1.15] tracking-tight">
        {message}
      </p>
      <p className="mt-2 max-w-[18rem] text-sm leading-snug opacity-90">
        {HINTS[status]}
      </p>
    </div>
  );
}
