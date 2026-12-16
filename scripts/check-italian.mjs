import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8');
const dir = 'apps/web/src/locales/it';
const ids = readdirSync('docs/games')
  .filter((name) => name.endsWith('.md') && name !== 'README.md')
  .map((name) => name.slice(0, -3));
assert.equal(ids.length, 60);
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
