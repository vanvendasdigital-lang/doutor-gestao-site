#!/usr/bin/env node
// Coloca <link rel="canonical"> em toda index.html que ainda nao tem.
// Roda a cada deploy, depois do generate.js (ver netlify.toml).
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE_URL = 'https://doutorgestao.com.br';
const SKIP_DIRS = new Set(['.git', 'node_modules', 'build', 'admin']);

function walk(dir, files) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name), files);
    } else if (entry.isFile() && entry.name === 'index.html') {
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

let injected = 0;
let skipped = 0;

for (const file of walk(ROOT, [])) {
  const html = fs.readFileSync(file, 'utf8');
  if (/rel=["']canonical["']/i.test(html)) { skipped++; continue; }
  if (!html.includes('</head>')) {
    console.warn(`[inject-canonical] sem </head>: ${path.relative(ROOT, file)}`);
    continue;
  }
  const rel = path.relative(ROOT, path.dirname(file)).split(path.sep).join('/');
  const url = rel ? `${BASE_URL}/${rel}/` : `${BASE_URL}/`;
  fs.writeFileSync(file, html.replace('</head>', `<link rel="canonical" href="${url}">\n</head>`), 'utf8');
  injected++;
}

console.log(`[inject-canonical] ${injected} pagina(s) atualizada(s), ${skipped} ja tinham a tag.`);
