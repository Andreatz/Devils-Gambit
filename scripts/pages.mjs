// Package the native rules for a static host. Only this build opts into the worker.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const dist = 'apps/web/dist';
const wasm = readFileSync('crates/target/wasm32-unknown-unknown/release/wp_rules.wasm');
const hash = createHash('sha256').update(wasm).digest('hex').slice(0, 12);
const url = `assets/rules-${hash}.wasm`;
writeFileSync(`${dist}/${url}`, wasm);
const html = readFileSync(`${dist}/index.html`, 'utf8');
if (!html.includes('</head>')) throw new Error('Missing HTML head');
writeFileSync(`${dist}/index.html`, html.replace('</head>', `<meta name="game-engine" content="${url}"></head>`));
