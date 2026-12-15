// Mothlight Twins — a spot-the-difference game, handed in for make.fun.
//
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser; it plays offline with keyboard and mouse and loads
// nothing from the network). This program is the hand-in: it copies game/
// and screenshots/ beside itself into the output directory and writes
// dossier.json there with the kit's buildDossier, so the judge reads
// exactly the screenshots and source outline the library produces.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The output is deterministic: two runs write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The competition gate's own caps, so a local run refuses what the
// scorer would refuse: at most 4 screenshots of 256 KiB, a game tree
// of at most 993 entries / 48 MiB, paths of at most 1000 bytes, and a
// dossier source text of at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

console.log('Mothlight Twins — spot the difference');
console.log('  levels: Lantern Harbor · The Clockmaker\'s Workshop · The Moon Garden');
console.log('  12 differences per level, keyboard + mouse, offline static files');
console.log(`  wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${out}`);
