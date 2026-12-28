// Run against dist with the same setup as browser.cjs. Optional DEV points to Vite.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 375, height: 667 }, hasTouch: true });
    p.setDefaultTimeout(16000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    const snap = (name) => p.screenshot({ path: (process.env.SHOTS || '.tmp') + '/' + name + '.png' });
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('corebreaker.save.v2')));
    const enter = () => p.tap('[data-a=arsenal]');
    const tap = (id) => p.tap('[data-gear="' + id + '"]');
    await p.goto(process.env.URL || 'http://127.0.0.1:4173/corebreaker/');
    await snap('title');
    await enter();
    await snap('startgear');
    await tap('item:1');
    await tap('fit');
    await tap('lock');
    await tap('star');
    await tap('plus');
    await snap('detail');
    await tap('tab:1');
    await snap('forge');
    await tap('craft:4');
    const data = await read();
    assert.equal(data.arsenal.mounts[0][0], 1);
    assert.equal(data.arsenal.items[0].star, true);
    assert.equal(data.arsenal.items[0].lock, true);
    assert.equal(data.arsenal.items[0].plus, 1);
    assert.equal(data.arsenal.items.length, 2);
    await p.evaluate(() => {
      const key = 'corebreaker.save.v2',
        s = JSON.parse(localStorage.getItem(key)),
        a = s.arsenal;
      s.xp = 900;
      s.rank = 8;
      a.shards = 100;
      for (const model of [54, 36, 41, 46, 2, 8, 31, 19, 33, 37, 22, 11]) {
        a.items.push({
          id: a.next++,
          model,
          level: 12,
          plus: 2,
          rolls: model < 12 ? [2] : model < 24 ? [2, 5] : model < 36 ? [2, 5] : [2, 5, 8],
        });
      }
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload();
    await enter();
    const width = () =>
      p.evaluate(() => {
        const el = document.querySelector('.screen');
        return el.scrollWidth - el.clientWidth;
      });
    assert.equal(await width(), 0);
    await snap('inventory');
    await tap('item:3');
    await snap('compare');
    await tap('fit');
    await tap('roll:0');
    assert.notEqual((await read()).arsenal.items[2].rolls[0], 2);
    await tap('tab:2');
    await snap('stats');
    await tap('tab:3');
    await tap('train:0');
    await tap('tree:3');
    await tap('train:19');
    await snap('pilot');
    assert.equal((await read()).arsenal.skills[19], 1);
    await tap('tab:0');
    await p.selectOption('[data-sort=Grade]', '0');
    p.once('dialog', (dialog) => dialog.dismiss());
    await tap('bulk');
    assert.equal((await read()).arsenal.items.length, 14);
    p.once('dialog', (dialog) => dialog.accept());
    await tap('bulk');
    await p.waitForFunction(
      () => JSON.parse(localStorage.getItem('corebreaker.save.v2')).arsenal.items.length === 13,
    );
    await p.reload();
    await enter();
    assert.equal((await read()).arsenal.items[0].id, 1);
    await p.evaluate(() => {
      for (const k of ['corebreaker.save.v2', 'corebreaker.save.backup']) localStorage.setItem(k, '{bad');
    });
    await p.reload();
    await p.waitForSelector('#recover');
    assert.equal(await p.evaluate(() => localStorage.getItem('corebreaker.save.v2')), '{bad');
    await p.setInputFiles('#recover', {
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    });
    await enter();
    assert.equal((await read()).arsenal.items[0].plus, 1);
    if (process.env.DEV) {
      await p.goto(process.env.DEV + '?qa');
      await p.waitForFunction(() => !!window.__scene);
      await p.evaluate(() => {
        const key = 'corebreaker.save.v2';
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 2,
            xp: 0,
            rank: 1,
            unlocks: ['guardian'],
            arsenal: {
              version: 1,
              items: [],
              skills: Array(20).fill(0),
              mounts: Array(3).fill(Array(6).fill(0)),
              next: 1,
              shards: 0,
              rare: 2,
              dry: 19,
            },
          }),
        );
      });
      await p.reload();
      await p.waitForFunction(() => !!window.__scene);
      await p.evaluate(() => document.querySelector('[data-dev=load]').click());
      await p.waitForFunction(() => window.__scene()?.balls?.length);
      await p.evaluate(() => {
        document.querySelector('details').removeAttribute('open');
        document.querySelector('[data-dev=clear]').click();
      });
      await p.waitForSelector('.drop');
      await p.waitForTimeout(700);
      await snap('reward');
      await p.tap('.drop summary');
      await snap('lootdetails');
      await p.tap('.drop summary');
      await p.tap('[data-fit-now]');
      const saved = await read();
      assert.equal(saved.arsenal.items.length, 1);
      assert(saved.arsenal.mounts[0].includes(saved.arsenal.items[0].id));
      assert(saved.arsenal.items[0].model >= 36);
      await p.reload();
      await p.tap('[data-a=continue]');
      await p.waitForSelector('[data-m]');
      assert.deepEqual((await read()).arsenal, saved.arsenal);
    }
    assert.deepEqual(errors, []);
    console.log('PASS Arsenal interactions, reload and recovery. Vite stage clear:', !!process.env.DEV);
  } finally {
    await b.close();
  }
})();
