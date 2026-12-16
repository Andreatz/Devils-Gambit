import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8');
const dir = 'apps/web/src/locales/it';
const ids = readdirSync('docs/games')
  .filter((name) => name.endsWith('.md') && name !== 'README.md')
  .map((name) => name.slice(0, -3));
assert.equal(ids.length, 60);
const nouns = Object.values(JSON.parse(read('crates/rules/src/games/hidden_word_it.json')));
assert.equal(nouns.length, 300);
assert.equal(new Set(nouns).size, nouns.length);
for (let season = 1; season <= 3; season++) {
  const overview = read(`docs/show/it/season-${season}.md`);
  for (const [, game] of overview.matchAll(/\]\(([a-z0-9-]+)\.md\)/g)) assert.ok(ids.includes(game), game);
}
const slots = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
for (const id of [...ids, 'common']) {
  const { name, short, strings, patterns } = JSON.parse(read(`${dir}/${id}.json`));
  if (id !== 'common') {
    assert.ok(name && short);
    assert.ok(read(`docs/show/it/${id}.md`).startsWith(`# ${name}\n`));
    assert.ok(read(`${dir}/howto/${id}.md`).startsWith(`**Obiettivo** ${short}`));
  }
  for (const [source, translated] of Object.entries(strings)) {
    assert.ok(translated.trim(), source);
    assert.deepEqual(slots(translated), slots(source), source);
  }
  for (const [source, translated] of patterns ?? []) {
    assert.ok(translated.trim(), source);
    assert.doesNotThrow(() => new RegExp(`^(?:${source})$`));
  }
}
console.log(`Verificati ${ids.length} giochi in italiano.`);
