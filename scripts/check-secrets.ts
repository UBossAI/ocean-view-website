/**
 * npm run check:secrets
 * 1. Fails if a forbidden file is tracked by git (.env*, keys, _source/, ...).
 * 2. Fails if private identifiers appear in src/ or dist/ (when dist/ exists).
 * Complements the gitleaks scan in CI, which covers full git history.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { forbiddenTracked, scanText, type Finding } from './secrets-lib.ts';

const TEXT_EXT = new Set([
  '.ts',
  '.js',
  '.mjs',
  '.astro',
  '.svelte',
  '.css',
  '.html',
  '.json',
  '.xml',
  '.txt',
  '.svg',
  '.md',
  '.webmanifest',
]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
const forbidden = forbiddenTracked(tracked);

const findings: Finding[] = [];
for (const root of ['src', 'dist']) {
  if (!existsSync(root)) continue;
  for (const file of walk(root)) {
    if (!TEXT_EXT.has(extname(file))) continue;
    findings.push(...scanText(file, readFileSync(file, 'utf8')));
  }
}

if (forbidden.length)
  console.error(
    'Forbidden files are tracked by git:\n' + forbidden.map((f) => `  ${f}`).join('\n'),
  );
if (findings.length)
  console.error(
    'Private identifiers found:\n' +
      findings.map((f) => `  ${f.file}:${f.line} ${f.rule}`).join('\n'),
  );
if (forbidden.length || findings.length) process.exit(1);
console.log(
  `check:secrets OK (${tracked.length} tracked files, src${existsSync('dist') ? ' + dist' : ''} scanned)`,
);
