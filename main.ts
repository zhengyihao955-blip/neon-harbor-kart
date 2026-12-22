// Neon Harbor Kart hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (one self-contained index.html,
// pseudo-3D canvas, no network). This program copies game/ and screenshots/ to
// the output directory and writes dossier.json with the vendored make.fun
// library, which is what the judge reads: the screenshots plus a source outline.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the competition gate: 4 screenshots of at most 256 KiB each,
// game/ within 993 entries and 48 MiB, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('neon-harbor-kart: dossier.json written to', outputDir);
} catch (err) {
  console.error('neon-harbor-kart: buildDossier refused:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
}
