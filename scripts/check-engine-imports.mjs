// Fails when code in src/engine imports anything outside src/engine.
// The engine must stay reusable for every game in src/games.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const engine = path.join(src, 'engine');
const importRe = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\1/g;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const violations = [];
for (const file of walk(engine).filter(f => f.endsWith('.ts'))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const [, , spec] of text.matchAll(importRe)) {
    let target;
    if (spec.startsWith('@/')) target = path.join(src, spec.slice(2));
    else if (spec.startsWith('.')) target = path.resolve(path.dirname(file), spec);
    else continue; // npm package
    if (!target.startsWith(engine + path.sep)) {
      violations.push(`${path.relative(root, file)} imports '${spec}'`);
    }
  }
}

if (violations.length > 0) {
  console.error('Engine code must not import from outside src/engine:\n  ' + violations.join('\n  '));
  process.exit(1);
}
console.log('Engine imports OK');
