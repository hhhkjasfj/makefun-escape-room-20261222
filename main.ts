// main.ts — hands The Astronomer's Observatory in: copies game/ and
// screenshots/ from beside this file to /output (MAKEFUN_OUTPUT_DIR
// stands in outside the grader) and writes /output/dossier.json with
// the kit's vendored buildDossier, byte for byte as the gate rebuilds
// it. Node 22 standard library only, deterministic, no network.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: 3-4 screenshots of at most 256 KiB, game/ at most
// 993 entries and 48 MiB, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const gameDir = join(here, "game");
const shotsDir = join(here, "screenshots");
if (!existsSync(join(gameDir, "index.html"))) fail("game/index.html is missing");
if (!existsSync(shotsDir)) fail("screenshots/ is missing");

const shots = readdirSync(shotsDir).filter((name) => !name.startsWith(".")).sort();
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ holds ${shots.length} images, the gate wants 3 or 4`);
}
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > caps.screenshots.max_bytes) {
    fail(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) fail(`buildDossier refuses this entry: ${err.message}`);
  throw err;
}

console.log(
  `The Astronomer's Observatory handed in: game/ + ${shots.length} screenshots + dossier.json -> ${out}`,
);
