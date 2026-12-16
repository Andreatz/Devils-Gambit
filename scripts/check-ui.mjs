// Test both wp-server and the static Pages bundle. CI installs Playwright in a temporary directory.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

// Include lazy-loaded games and rule pages, even those the smoke test doesn't visit.
const dist = 'apps/web/dist';
for (const file of readdirSync(dist, { recursive: true })) {
  if (!/\.(html|js|json|css)$/.test(file)) continue;
  assert.ok(!/wicked\s+plan/i.test(readFileSync(`${dist}/${file}`, 'utf8')), `Old game title in ${file}`);
}

const base = process.env.BASE_URL || 'http://127.0.0.1:8787/';
const source = process.env.BASE_URL ? 'offline.json' : 'api/catalogue';
const data = await (await fetch(new URL(source, base))).json();
const games = data.catalogue ?? data;
assert.equal(games.length, 60);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  if (process.env.BASE_URL) {
    page.on('websocket', (ws) => errors.push(ws.url()));
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(`${res.status()} ${res.url()}`);
    });
  }
  const checkTitle = async (label) => {
    const name = "Devil's Gambit";
    assert.equal(await page.title(), name);
    assert.equal(await page.locator('.brand span').textContent(), name);
    assert.equal(await page.locator('.brand').getAttribute('aria-label'), `${name}, ${label}`);
    assert.equal(await page.locator('h1.title').textContent(), name);
    assert.ok((await page.locator('.footer').textContent()).includes(name));
  };
  await page.goto(base);
  await page.waitForSelector('.game-btn');
  assert.equal(await page.locator('html').getAttribute('lang'), 'it');
  await checkTitle('inizio pagina');
  assert.deepEqual(await page.locator('.lang-btn').allTextContents(), ['IT', 'EN']);
  await page.locator('.lang-btn').last().click();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  await checkTitle('top of the page');
  await page.reload();
  await page.waitForSelector('.game-btn');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  await page.locator('.lang-btn').first().click();
  assert.equal(await page.locator('.game-btn').count(), 60);
  for (const { id } of games) {
    const { name } = JSON.parse(readFileSync(`apps/web/src/locales/it/${id}.json`, 'utf8'));
    const card = page.locator('.game-btn').filter({ has: page.locator('.game-head').getByText(name, { exact: true }) });
    await card.dispatchEvent('click');
    await page.waitForSelector('.tx-title');
    assert.equal(await page.locator('.tx-title').textContent(), name);
    assert.equal(await page.locator('.tx-goal strong').first().textContent(), 'Obiettivo');
    await page.locator('.howto .btn.primary').dispatchEvent('click');
    await page.waitForSelector('.game-screen .game-title h2');
    assert.equal(await page.locator('.game-screen .game-title h2').first().textContent(), name);
    assert.equal(await page.locator('.banner.error').count(), 0);
    if (id === 'count-the-cubes') {
      const rounds = await page.locator('.dots .dot').count();
      assert.ok(rounds > 0);
      for (let i = 0; i < rounds; i++) {
        await page.locator('.pad-keys .key').first().click();
        await page.locator('.pad-keys .key.ok').click();
        await page.locator('.dots .dot:is(.ok, .bad)').nth(i).waitFor();
      }
      await page.waitForSelector('.card.result .score.big');
      console.log('Partita completata', await page.locator('.card.result .score.big').textContent());
    }
    if (id === 'word-block-tower') {
      assert.match(await page.locator('.wbt-topic strong').innerText(), /animali|frutta|colori|corpo|cucina|meteo/i);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(`Verificato ${id} · ${name} · eccedenza orizzontale ${overflow}px`);
    await page.locator('.game-nav button').first().dispatchEvent('click');
    await page.waitForSelector('.game-btn');
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}#/rules/hidden-word`);
  await page.waitForSelector('.rules-record .md h3');
  assert.equal(await page.locator('.rules-record .md h3').first().textContent(), 'Come si gioca qui');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
