import { expect, it } from 'vitest';
import { fresh, importSave, newRun, validate } from './save';
import { recipes, needs, ready, activate, mastery, creditFlight, pathOffer } from './evolution';
import { ships, fit, fleet } from './city';
import { available } from './combat';
import type { Element } from './types';

for (const [i, [name]] of recipes.entries()) {
  it('can build and opt into ' + name, () => {
    const p = fresh(),
      r = newRun('campaign', 'guardian');
    p.run = r;
    if (i === 3) r.elements = ['kinetic'];
    for (const { key, rank, upgrade } of needs(i)) {
      if (upgrade) {
        expect(available(r)).toContain(upgrade);
        r.upgrades[key] = rank;
      } else r.elements.push(key as Element);
    }
    expect(ready(r)).toEqual([]);
    r.stage = 2;
    expect(ready(r)).toContain(i);
    expect(activate(p, i)).toBe(false);
    r.phase = 'evolve';
    expect(activate(p, i)).toBe(true);
    expect(activate(p, i)).toBe(false);
    const loaded = importSave(JSON.stringify(p));
    expect(loaded.discoveries).toEqual([i]);
    expect(loaded.run?.evolved).toEqual([i]);
  });
}
it('offers only valid tracked upgrades outside daily', () => {
  const r = newRun('campaign', 'guardian');
  expect(pathOffer(r, 8)?.id).toBe('charge');
  r.upgrades.charge = 1;
  expect(pathOffer(r, 8)?.id).toBe('charge');
  r.elements = ['ice', 'kinetic'];
  expect(pathOffer(r, 8)).toBeUndefined();
  r.mode = 'daily';
  expect(pathOffer(r, 2)).toBeUndefined();
});
it('migrates Arsenal mounts without losing the Rebirth blueprint or old run', () => {
  const p = fresh();
  p.rank = 11;
  p.arsenal.mounts.length = 3;
  p.arsenal.mounts[2][0] = 1;
  p.city.levels[6] = 2;
  p.city.parts = [1, 0, 0];
  p.city.fit = [0, -1, -1];
  p.run = newRun('quick', 'magnetar');
  const q = importSave(JSON.stringify(p));
  expect(q.arsenal.mounts).toHaveLength(6);
  expect(q.arsenal.mounts[2][0]).toBe(1);
  expect(fit(q, 5, 0)).toBe(true);
  expect(q.city.fit).toEqual([0, -1, -1, -1, -1, 0]);
  expect(fleet(q)).toEqual(ships);
  expect(q.run).toEqual(p.run);
  expect(validate(q)).toBe(true);
});
it('keeps ship mastery independent and caps ranks', () => {
  const p = fresh();
  p.run = newRun('campaign', 'engineer');
  for (let i = 0; i < 50; i++) creditFlight(p);
  expect(mastery(p, 'engineer')).toBe(10);
  expect(mastery(p, 'titan')).toBe(0);
  p.discoveries = [16];
  expect(validate(p)).toBe(false);
});
it('stops at two evolutions', () => {
  const r = newRun('campaign', 'striker');
  r.stage = 10;
  r.evolved = [0, 3];
  r.upgrades = { charge: 2, shield: 1 };
  expect(ready(r)).toEqual([]);
});
