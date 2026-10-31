import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadAllEvents } from "../src/lib/venues/index";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const outPath = join(root, "public", "data", "events.json");

async function main() {
  console.log("Scraping stadium, arena, and Boxpark listings...");
  const payload = await loadAllEvents();
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`Wrote ${outPath}`);
  console.log(`checkedAt=${payload.checkedAtLabel} drive=${payload.driveStatus}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
