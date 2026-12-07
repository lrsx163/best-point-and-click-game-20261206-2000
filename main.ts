// The Clockwork Conservatory — make.fun best point-and-click game entry,
// improved edition (Node 22, standard library only). Hands the game in:
// copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the kit's vendor/makefun-game.ts, copied
// unchanged. Run locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with: node serve.ts  (then open http://localhost:8080)
// The improved edition adds a fifth scene (the herb nook and its stone-owl
// riddle), a starlight seed, two endings, Alder's deeper memory, tiered
// hints with a journal, labelled hotspots, full keyboard play, per-room
// ambience, and brighter painted scenes — all static files under game/.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
