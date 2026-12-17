#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TAG = '<script src="/assets/tracking.js" defer></script>';
const MARKER = 'assets/tracking.js';

const SKIP_DIRS = new Set(['.git', 'node_modules', 'build']);

function walk(dir, files) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name), files);
    } else if (entry.isFile() && entry.name === 'index.html') {
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

const files = walk(ROOT, []);
let injected = 0;
let skipped = 0;

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes(MARKER)) {
    skipped++;
    continue;
  }
  if (!html.includes('</body>')) {
    console.warn(`[inject-tracking] sem </body>: ${path.relative(ROOT, file)}`);
    continue;
  }
  const updated = html.replace('</body>', `  ${TAG}\n</body>`);
  fs.writeFileSync(file, updated, 'utf8');
  injected++;
}

console.log(`[inject-tracking] ${injected} pagina(s) atualizada(s), ${skipped} ja tinham a tag.`);
