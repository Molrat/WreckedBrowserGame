// Fails when a file imports from a layer it may not depend on. The rules are in
// docs/architecture/layers.md; keep the two in step.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const importRe = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\1/g;

// For a file (path relative to the repo root, with '/'), the folders it may import from.
// Returns null for a file outside every known layer: add a rule before adding the folder.
function allowedFor(file) {
  const [top, layer, game] = file.split('/');
  if (top === 'server') return ['server/src', 'src/protocol'];
  if (layer === 'engine') return ['src/engine'];
  if (layer === 'protocol') return ['src/protocol'];
  if (layer === 'session') return ['src/engine', 'src/protocol', 'src/session'];
  if (layer === 'games') return ['src/engine', 'src/session/contract', `src/games/${game}`];
  if (layer === 'app') return ['src/engine', 'src/protocol', 'src/session', 'src/games', 'src/app'];
  return null;
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function targetOf(file, spec) {
  if (spec.startsWith('@/')) return path.join(src, spec.slice(2));
  if (spec.startsWith('.')) return path.resolve(path.dirname(file), spec);
  return null; // npm package or node built-in
}

const rel = file => path.relative(root, file).split(path.sep).join('/');
const files = [...walk(src), ...walk(path.join(root, 'server', 'src'))].filter(f => /\.tsx?$/.test(f));
const violations = [];
for (const file of files) {
  const allowed = allowedFor(rel(file));
  if (!allowed) {
    violations.push(`${rel(file)} is in no known layer (add a rule to scripts/check-layers.mjs)`);
    continue;
  }
  for (const [, , spec] of fs.readFileSync(file, 'utf8').matchAll(importRe)) {
    const target = targetOf(file, spec);
    if (!target) continue;
    const targetRel = rel(target);
    if (!allowed.some(prefix => targetRel === prefix || targetRel.startsWith(prefix + '/'))) {
      violations.push(`${rel(file)} imports '${spec}'`);
    }
  }
}

if (violations.length > 0) {
  console.error('Layer rule violations (see docs/architecture/layers.md):');
  for (const v of violations) console.error('  ' + v);
  process.exit(1);
}
console.log('Layer check passed.');
