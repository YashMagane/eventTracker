import { describe, expect, it } from "vitest";
import { loadAllEvents } from "./index";

describe("loadAllEvents", () => {
  it("marks a venue unknown when its fetch fails, without inventing a clear tick", async () => {
    const fetchImpl: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("wembleystadium.com")) {
        return new Response("boom", { status: 500 });
      }
      if (url.includes("ovoarena.co.uk")) {
        return new Response(
          `<html><title>OVO Arena</title>
          <script type="application/ld+json">${JSON.stringify({
            "@type": "Event",
            name: "Quiet Night",
            startDate: "2026-11-01T20:00:00+00:00",
          })}</script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url.includes("eventbrite.com")) {
        return new Response(
          `<html><title>Boxpark Wembley</title>
          <script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
            props: { pageProps: { events: [] } },
          })}</script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      return new Response("missing", { status: 404 });
    };

    const payload = await loadAllEvents(
      fetchImpl,
      new Date("2026-10-31T08:00:00+00:00"),
    );

    const stadium = payload.venues.find((v) => v.venueId === "stadium");
    expect(stadium?.status).toBe("unknown");
    expect(stadium?.error).toMatch(/500/);
    expect(payload.driveStatus).toBe("unknown");
  });
});
