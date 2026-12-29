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
    const url = process.env.URL || 'http://127.0.0.1:4173/corebreaker/';
    await p.goto(url);
    const open = async () => {
      await p.tap('[data-a=new]');
      await p.tap('[data-mode=campaign]');
    };
    await open();
    await snap('firstmap');
    assert.equal(await p.locator('[data-node]:enabled').count(), 1);
    await p.tap('[data-turn="1"]');
    assert(await p.isDisabled('[data-go]'));
    await p.tap('[data-turn="-1"]');
    await p.tap('[data-go]');
    await p.tap('[data-ship=guardian]');
    await p.tap('[data-element=fire]');
    await p.waitForSelector('canvas');
    await p.waitForTimeout(1100);
    await snap('ch0');
    const seed = async (patch) => {
      await p.evaluate((patch) => {
        const k = 'corebreaker.save.v2',
          s = JSON.parse(localStorage.getItem(k));
        Object.assign(s.run, patch);
        localStorage.setItem(k, JSON.stringify(s));
      }, patch);
      await p.reload();
      await p.tap('[data-a=continue]');
    };
    await seed({ phase: 'route', stage: 1 });
    assert.equal(await p.locator('[data-node]:enabled').count(), 2);
    await p.tap('[data-node="2"]');
    await snap('branch');
    await p.tap('[data-go]');
    await p.waitForSelector('canvas');
    assert.equal((await read()).run.stage, 2);
    await seed({ phase: 'route', stage: 40 });
    await snap('signal');
    await p.tap('[data-skip]');
    await p.tap('[data-back]');
    await p.tap('[data-a=continue]');
    await p.tap('[data-go]');
    await p.waitForSelector('canvas');
    assert.equal((await read()).run.stage, 41);
    for (const chapter of [1, 2, 3, 4, 5, 6, 7]) {
      await seed({ phase: 'battle', stage: chapter * 10 + 1 });
      await p.waitForSelector('canvas');
      await p.waitForTimeout(1300);
      await snap('ch' + chapter);
      await p.tap('[data-launch]');
      await p.waitForTimeout(300);
      assert.deepEqual(errors, []);
    }
    console.log('PASS map, branch, saved route, story skip, each chapter');
  } finally {
    await b.close();
  }
})();
