// Run against dist with the same setup as browser.cjs.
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
    await p.goto(process.env.URL || 'http://127.0.0.1:4173/corebreaker/');
    await p.tap('[data-a=new]');
    await p.tap('[data-a=hunt]');
    await snap('hunt');
    assert.equal(await p.locator('[data-hunt]').count(), 10);
    await p.tap('[data-hunt="2"]');
    await p.tap('[data-ship=guardian]');
    await p.tap('[data-element=fire]');
    await p.waitForSelector('canvas');
    assert.equal((await read()).run.titan, 2);
    for (const [id, stage] of [5, 10, 15, 20, 10, 10, 15, 20, 5, 15, 20].entries()) {
      await p.evaluate(
        ([titan, stage]) => {
          const k = 'corebreaker.save.v2',
            s = JSON.parse(localStorage.getItem(k));
          Object.assign(s.run, {
            titan,
            stage,
            upgrades: { ...s.run.upgrades, damage: stage === 20 ? 4 : 2 },
          });
          localStorage.setItem(k, JSON.stringify(s));
        },
        [id, stage],
      );
      await p.reload();
      await p.tap('[data-a=continue]');
      await p.waitForSelector('canvas');
      await p.waitForTimeout(1800);
      await snap('boss' + id);
      await p.tap('[data-launch]');
      await p.waitForTimeout(450);
      assert.deepEqual(errors, []);
      console.log('PASS', id);
    }
  } finally {
    await b.close();
  }
})();
