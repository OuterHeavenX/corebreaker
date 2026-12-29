import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Pin a complete build including Vite's hashed dependencies.
const icons = readdirSync('dist').filter(f => f.startsWith('frontiers-') && f.endsWith('.png')).sort().map(f => './'+f);
const assets = icons.concat(readdirSync('dist/assets').sort().map(file => './assets/' + file));
const worker = readFileSync('public/sw.js','utf8');
const id = createHash('sha256').update(worker);
for(const path of ['index.html','manifest.webmanifest','icon.svg', ...assets]) id.update(readFileSync('dist/'+path));
writeFileSync('dist/sw.js',worker.replace('__VERSION__',id.digest('hex').slice(0,16))
    .replace('/* ASSETS */',JSON.stringify(assets).slice(1,-1)));
