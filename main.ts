// The Tide Lantern — hand-in program (Node 22, standard library only).
//
// The game itself is the plain static site under game/: an ES-module point and click adventure
// that a browser opens from game/index.html with no build step and no network request. This
// program's one job is to package that folder for make.fun: it copies game/ and screenshots/ from
// beside this file into the output directory (the grader's /output, or MAKEFUN_OUTPUT_DIR when run
// locally) and writes dossier.json — the screenshots and a text outline of the source the judge
// reads — using the kit's own buildDossier from vendor/makefun-game.ts, which is never edited.
//
// It runs twice in the grader and both runs must write the same bytes, so nothing here reads a
// clock, a random source or the environment beyond MAKEFUN_OUTPUT_DIR: the same folders always give
// the same dossier.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and play the game with:
//   node serve.ts        # then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps, mirrored so a local run refuses exactly what the server would. */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

/** Copy the two folders the entry ships into the output directory. */
function stageOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) {
    mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
    cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  }
}

/**
 * A quick preflight before the dossier, so a local run fails with plain words on the things that
 * most often break a hand-in: a missing page, a missing shoot, an oversize screenshot.
 */
function preflight(): string[] {
  const problems: string[] = [];
  const index = join(outputDir, 'game', 'index.html');
  if (!existsSync(index)) problems.push('game/index.html is missing');
  else if (statSync(index).size > INDEX_HTML_MAX_BYTES) problems.push('game/index.html is over 1 MiB');

  const shotsDir = join(outputDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (1 to 4 real renders, the first by name is the cover)');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > DOSSIER_MAX_IMAGES) problems.push(`screenshots/ has ${shots.length} images (max ${DOSSIER_MAX_IMAGES})`);
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > DOSSIER_MAX_BYTES) problems.push(`screenshots/${name} is ${size} bytes (max ${DOSSIER_MAX_BYTES})`);
    }
  }
  return problems;
}

/** Write the dossier from the staged folder; return buildDossier's error, if any. */
function writeDossier(): Error | null {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
    return null;
  } catch (err) {
    return err instanceof Error ? err : new Error(String(err));
  }
}

/** Turn a refusal into the fixing words a person running this locally wants to read. */
function explain(err: Error): string {
  return [
    `main.ts: buildDossier refused this entry: ${err.message}`,
    '  caps: game/ <= 993 files and 48 MiB; index.html <= 1 MiB; screenshots/ <= 4 images',
    `  screenshots: <= ${Math.floor(DOSSIER_MAX_BYTES / 1024)} KiB each, long side <= 1280, short side >= 480`,
    '  paths: every reference is a data: URI or a file inside game/; no network request',
  ].join('\n');
}

stageOutput();
const problems = preflight();
if (problems.length > 0) {
  console.error(`main.ts: the entry is not ready (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const refusal = writeDossier();
if (refusal) {
  console.error(explain(refusal));
  process.exit(1);
}
console.log(`The Tide Lantern handed in: game/ and screenshots/ copied to ${outputDir}, dossier.json written.`);
