/**
 * Contrôle de taille par page (PERF-003, spec §11.1) : JS et CSS référencés, gzip.
 * ponytail: plafonds uniques (les plus larges de §11.1) ; par gabarit si un budget plus serré doit être tenu.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMITS = { js: 12 * 1024, css: 22 * 1024 };
const html = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const gz = (path) => gzipSync(readFileSync(join('dist', path))).length;
let failed = false;

for (const file of html) {
  const source = readFileSync(join('dist', file), 'utf8');
  const sum = (re) => [...source.matchAll(re)].reduce((total, [, url]) => total + gz(url), 0);
  const js = sum(/<script[^>]+src="\/([^"]+)"/g);
  const css = sum(/<link[^>]+rel="stylesheet"[^>]+href="\/([^"]+)"/g);
  const over = js > LIMITS.js || css > LIMITS.css;
  failed ||= over;
  console.log(
    `${over ? '✖' : '✓'} ${file}  JS ${(js / 1024).toFixed(1)} Ko  CSS ${(css / 1024).toFixed(1)} Ko`,
  );
}

if (failed) {
  console.error(
    `Budget dépassé : JS ≤ ${LIMITS.js / 1024} Ko, CSS ≤ ${LIMITS.css / 1024} Ko gz par page.`,
  );
  process.exit(1);
}
