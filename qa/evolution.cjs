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
    const edit = async (patch) => {
      await p.evaluate(patch);
      await p.reload();
    };
    await p.goto(process.env.URL || 'http://127.0.0.1:4173/corebreaker/');
    await p.tap('[data-a=evolution]');
    await p.tap('[data-track="8"]');
    assert.equal((await read()).tracked, 8);
    await edit(() => {
      const key = 'corebreaker.save.v2',
        s = JSON.parse(localStorage.getItem(key));
      Object.assign(s, { rank: 11, xp: 1200, flights: [3, 6, 9, 12, 15, 18] });
      s.arsenal.mounts.length = 3;
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.tap('[data-a=evolution]');
    await snap('recipes');
    await p.tap('[data-panel="1"]');
    await p.tap('[data-hull="3"]');
    await p.tap('[data-color="2"]');
    await snap('mastery');
    assert.equal((await read()).arsenal.mounts.length, 6);
    assert.equal((await read()).finishes[3], 2);
    await p.tap('[data-exit]');
    await p.tap('[data-a=new]');
    await p.tap('[data-mode=campaign]');
    await p.tap("[data-go]");
    await snap('fleet');
    await p.tap('[data-ship=phantom]');
    await p.tap('[data-element=fire]');
    await p.waitForSelector('canvas');
    await edit(() => {
      const key = 'corebreaker.save.v2',
        s = JSON.parse(localStorage.getItem(key));
      Object.assign(s.run, { stage: 2, phase: 'upgrade', offers: ['damage'], upgrades: { charge: 1 } });
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.tap('[data-a=continue]');
    await p.tap('[data-m=u-charge]');
    await p.waitForSelector('[data-m=evo-8]');
    await p.reload();
    await p.tap('[data-a=continue]');
    await snap('synthesis');
    await p.tap('[data-m=evo-8]');
    await p.tap("[data-go]");
    await p.waitForSelector('canvas');
    await p.waitForTimeout(1000);
    await snap('phantom');
    const s = await read();
    assert.deepEqual(s.discoveries, [8]);
    assert.deepEqual(s.run.evolved, [8]);
    assert.equal(s.run.stage, 4); // The rescue and resource routes meet at mission 4.
    assert.deepEqual(errors, []);
    console.log('PASS Phantom and Supernova');
  } finally {
    await b.close();
  }
})();
