// Verifies that every Telugu string typed by hand in the React sources appears verbatim in
// the Angular sources, so translations are never paraphrased during the port.
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const reactRoot = fileURLToPath(new URL('..', import.meta.url));
const angularRoot = join(reactRoot, '..', 'src');
const telugu = /[\u0C00-\u0C7F]/;

// New interface strings with no Angular equivalent.
const allowed = new Map([['ప్రధాన కంటెంట్‌కు వెళ్ళండి', 'skip link; the Angular app had none']]);

function* walk(dir, extensions, skip = () => false) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (skip(path)) continue;
    if (entry.isDirectory()) yield* walk(path, extensions, skip);
    else if (extensions.includes(extname(entry.name))) yield path;
  }
}

const entities = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', '#39': "'" };
const normalize = (text) =>
  text
    .replace(/&(nbsp|amp|quot|apos|lt|gt|#39);/g, (_, name) => entities[name])
    .replace(/\s+/g, ' ')
    .trim();

const corpus = [...walk(angularRoot, ['.html', '.ts'])].map((file) => normalize(readFileSync(file, 'utf8'))).join('\n');

const literal = /(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g;
const failures = [];
let checked = 0;

for (const file of walk(join(reactRoot, 'src'), ['.ts', '.tsx'], (path) => path.includes('generated'))) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(literal)) {
    const value = normalize(match[2].replace(/\\(['"`\\])/g, '$1'));
    if (!telugu.test(value) || allowed.has(value)) continue;
    checked++;
    if (!corpus.includes(value)) {
      const line = source.slice(0, match.index).split('\n').length;
      failures.push(`${relative(reactRoot, file)}:${line}  ${value}`);
    }
  }
}

if (failures.length) {
  console.error(`Telugu copy not found in the Angular sources:\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(`check-copy: ${checked} Telugu strings match the Angular sources (${allowed.size} new string allowed).`);
