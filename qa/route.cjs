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
    // Vite-only instrumented clears. The production build has no debug panel.
    p.setDefaultTimeout(35000);
    await p.goto((process.env.DEV || 'http://127.0.0.1:5173/') + '?qa');
    const launch = async () => {
      await p.tap('[data-a=new]');
      await p.tap('[data-mode=campaign]');
      await p.tap('[data-go]');
      await p.tap('[data-ship=guardian]');
      await p.tap('[data-element=fire]');
    };
    const clear = async () => {
      await p.waitForFunction(() => window.__scene?.()?.balls?.length);
      await p.evaluate(() => {
        document.querySelector('details').removeAttribute('open');
        document.querySelector('[data-dev=clear]').click();
      });
    };
    await launch();
    await clear();
    await p.waitForSelector('.drop');
    await snap('maploot');
    const first = await read();
    assert(first.atlas.stars[0] >= 1);
    assert.equal(first.arsenal.items.length, 2);
    await p.tap('[data-m=element-ice]');
    await p.waitForSelector('[data-node="2"]');
    await p.reload();
    await p.tap('[data-a=continue]');
    await p.tap('[data-node="2"]');
    await p.tap('[data-go]');
    await clear();
    await p.waitForSelector('.drop');
    const second = await read();
    assert(second.rescues >= 5);
    assert.equal(second.arsenal.items.length, 3);
    for (const stage of [10, 40, 80]) {
      await p.evaluate((stage) => {
        const k = 'corebreaker.save.v2',
          s = JSON.parse(localStorage.getItem(k));
        Object.assign(s.run, { stage, elements: ['fire'], phase: 'battle', shield: 100 });
        delete s.run.offers;
        localStorage.setItem(k, JSON.stringify(s));
      }, stage);
      await p.reload();
      await p.tap('[data-a=continue]');
      await clear();
      await p.waitForSelector('.drop');
      const save = await read();
      assert.equal(save.arsenal.items.at(-1).seal, stage / 10 - 1);
      assert(save.atlas.stars[stage - 1] > 0);
      if (stage < 80) {
        await p.tap('[data-m=continue]');
        await p.waitForSelector('[data-node="' + (stage + 1) + '"]');
      } else {
        assert(!save.run);
        assert(save.unlocks.includes('endless'));
        await snap('mapending');
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS route settlement, boss loot, ending and unlock');
  } finally {
    await b.close();
  }
})();
