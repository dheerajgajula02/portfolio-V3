#!/usr/bin/env node
/**
 * `next start` does not work with output:'standalone'. The standalone bundle
 * expects static assets copied in beside its server.js. This locates server.js
 * (its depth varies with the detected tracing root), copies the assets next to
 * it, and prints the path so `npm start` can boot the exact artefact a
 * container would run.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const standalone = path.join(root, '.next', 'standalone');

if (!fs.existsSync(standalone)) {
  console.error('no .next/standalone — run `npm run build` first');
  process.exit(1);
}

/** find server.js at any depth under .next/standalone */
function findServer(dir, depth = 0) {
  if (depth > 4) return null;
  const direct = path.join(dir, 'server.js');
  if (fs.existsSync(direct)) return direct;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'node_modules' || entry.name === '.next') continue;
    const hit = findServer(path.join(dir, entry.name), depth + 1);
    if (hit) return hit;
  }
  return null;
}

const server = findServer(standalone);
if (!server) {
  console.error('could not locate server.js inside .next/standalone');
  process.exit(1);
}

const appDir = path.dirname(server);

for (const [from, to] of [
  [path.join(root, '.next', 'static'), path.join(appDir, '.next', 'static')],
  [path.join(root, 'public'), path.join(appDir, 'public')],
]) {
  if (!fs.existsSync(from)) continue;
  fs.rmSync(to, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
  console.log(`copied ${path.relative(root, from)} → ${path.relative(root, to)}`);
}

// write the resolved entrypoint so `npm start` never has to guess
fs.writeFileSync(path.join(root, '.standalone-entry'), path.relative(root, server));
console.log(`entrypoint: ${path.relative(root, server)}`);
