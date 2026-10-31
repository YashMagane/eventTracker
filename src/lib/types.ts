export type VenueId = "stadium" | "arena" | "boxpark";

export type VenueStatus = "clear" | "event" | "unknown";

export type DriveStatus = "clear" | "busy" | "unknown";

export interface VenueEvent {
  venueId: VenueId;
  name: string;
  /** YYYY-MM-DD in Europe/London */
  date: string;
  /** HH:mm in Europe/London, or null when time is TBA */
  startTime: string | null;
  /** Whether this listing should flip the morning drive banner */
  affectsDrive: boolean;
  sourceUrl?: string;
}

export interface VenueResult {
  venueId: VenueId;
  label: string;
  status: VenueStatus;
  events: VenueEvent[];
  error?: string;
}

export interface DaySummary {
  date: string;
  label: string;
  driveStatus: DriveStatus;
  events: VenueEvent[];
}

export interface EventsPayload {
  checkedAt: string;
  /** Preformatted Europe/London label so client and server match. */
  checkedAtLabel: string;
  today: string;
  driveStatus: DriveStatus;
  driveMessage: string;
  venues: VenueResult[];
  week: DaySummary[];
}
