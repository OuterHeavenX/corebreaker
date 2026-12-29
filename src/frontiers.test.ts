import { it, expect } from 'vitest';
import {
  atlas,
  fronts,
  exits,
  openNode,
  encounter,
  rating,
  record,
  bankedDelta,
  entryKit,
} from './frontiers';
import { fresh, newRun, importSave, validate } from './save';
import { awardStage } from './city';
import { salvage } from './arsenal';
import { SYMBOL_TO_ENEMY } from './data';

it('has a connected directed map and 72 distinct enemy grids', () => {
  const reached = new Set([1]);
  const grids = new Set<string>();
  expect(fronts.length).toBe(80);
  for (const m of fronts) {
    expect(reached.has(m.id)).toBe(true);
    for (const n of exits(m.id)) {
      expect(n).toBeGreaterThan(m.id);
      reached.add(n);
    }
    if (!m.boss) {
      grids.add(m.layout.join('/'));
      for (const row of m.layout) {
        expect(row.length).toBeLessThanOrEqual(7);
        for (const symbol of row) if (symbol !== '.') expect(SYMBOL_TO_ENEMY[symbol]).toBeTruthy();
      }
    }
  }
  expect(grids.size).toBe(72);
  expect(exits(80)).toEqual([]);
});
it('separates old campaigns and new route progress', () => {
  const p = fresh();
  p.campaignBest = 20;
  p.run = newRun('campaign', 'guardian');
  p.run.stage = 15;
  const q = importSave(JSON.stringify(p));
  expect(encounter(q.run!)).toBe(2);
  expect(openNode(q, 41)).toBe(true);
  expect(openNode(q, 42)).toBe(false);
  expect(atlas(q).stars.every((v) => !v)).toBe(true);
  q.run!.frontier = true;
  expect(encounter(q.run!)).toBe(-1);
  q.run!.stage = 81;
  expect(validate(q)).toBe(false);
});
it('opens both branches, pays stars once and banks rescue bonuses once', () => {
  const p = fresh();
  const r = newRun('campaign', 'guardian');
  p.run = r;
  r.frontier = true;
  r.rating = rating(80, 8);
  expect(openNode(p, 2)).toBe(false);
  expect(awardStage(p)).toBe(true);
  record(p, r);
  expect(awardStage(p)).toBe(false);
  expect(openNode(p, 2) && openNode(p, 3)).toBe(true);
  expect(openNode(p, 4)).toBe(false);
  r.stage = 2;
  record(p, r);
  expect(bankedDelta(r)).toBe(5);
  expect(openNode(p, 4)).toBe(true);
  const funds = p.city.funds;
  r.rating = 1;
  expect(record(p, r)).toBe(true);
  expect(bankedDelta(r)).toBe(0);
  expect(p.city.funds).toBe(funds);
  expect(p.atlas!.stars[1]).toBe(3);
  r.phase = 'route';
  expect(importSave(JSON.stringify(p)).run).toEqual(r);
  p.atlas!.stars[0] = 4;
  expect(validate(p)).toBe(false);
});
it('routes seals, shop and save validation for every mission', () => {
  const p = fresh();
  const r = newRun('campaign', 'striker');
  p.run = r;
  r.frontier = true;
  for (const { id, boss } of fronts) {
    r.stage = id;
    r.upgrades = entryKit(id);
    expect(salvage(p).seal).toBe(boss ? id / 10 - 1 : undefined);
    expect(validate(p)).toBe(true);
  }
});
