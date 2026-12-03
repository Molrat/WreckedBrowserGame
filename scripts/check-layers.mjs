// Fails when a file imports from a layer it may not depend on. The rules are in
// docs/architecture/layers.md; keep the two in step.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const importRe = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\1/g;

// For a file (path relative to src, with '/'), the folders under src it may import from.
// Returns null for a file outside every known layer: add a rule before adding the folder.
function allowedFor(file) {
  const [layer, game] = file.split('/');
  if (layer === 'engine') return ['engine'];
  if (layer === 'session') return ['engine', 'session'];
  if (layer === 'games') {
    const own = ['engine', 'session/contract', `games/${game}`];
    // main.ts is the game's composition root until the shell takes that over (phase 2).
    return file === `games/${game}/main.ts` ? [...own, 'session'] : own;
  }
  if (layer === 'home') return ['engine', 'session', 'games', 'home'];
  return null;
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function targetOf(file, spec) {
  if (spec.startsWith('@/')) return path.join(src, spec.slice(2));
  if (spec.startsWith('.')) return path.resolve(path.dirname(file), spec);
  return null; // npm package
}

const violations = [];
for (const file of walk(src).filter(f => /\.tsx?$/.test(f))) {
  const rel = path.relative(src, file).split(path.sep).join('/');
  const allowed = allowedFor(rel);
  if (!allowed) {
    violations.push(`src/${rel} is in no known layer (add a rule to scripts/check-layers.mjs)`);
    continue;
  }
  for (const [, , spec] of fs.readFileSync(file, 'utf8').matchAll(importRe)) {
    const target = targetOf(file, spec);
    if (!target) continue;
    const targetRel = path.relative(src, target).split(path.sep).join('/');
    const ok = allowed.some(prefix => targetRel === prefix || targetRel.startsWith(prefix + '/'));
    if (!ok) violations.push(`src/${rel} imports '${spec}'`);
  }
}

if (violations.length > 0) {
  console.error('Layer rule violations (see docs/architecture/layers.md):');
  for (const v of violations) console.error('  ' + v);
  process.exit(1);
}
console.log('Layer check passed.');
