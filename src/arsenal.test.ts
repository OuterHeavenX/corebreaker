import { describe, expect, it } from 'vitest';
import { fresh, validate, newRun, importSave } from './save';
import { RNG } from './sim';
import {
  catalog,
  make,
  mount,
  dismantle,
  loadout,
  train,
  reset,
  spent,
  level,
  enhance,
  reroll,
  salvage,
  craft,
  stats,
  attributes,
  validArsenal,
  traits,
} from './arsenal';
import { awardStage } from './city';
import { art } from './locker';

describe('Arsenal', () => {
  it('defines original art and names for every model, six sets, 18 legendary and six mythic', () => {
    const a = fresh().arsenal;
    expect(catalog.length).toBe(60);
    expect(new Set(catalog.map((t) => t.name)).size).toBe(60);
    expect(new Set(catalog.map((t) => art(make(a, t.id, 1, new RNG(1))))).size).toBe(60);
    expect(catalog.filter((t) => t.grade === 4)).toHaveLength(18);
    expect(catalog.filter((t) => t.grade === 5)).toHaveLength(6);
    expect(Object.keys(traits)).toHaveLength(5);
    expect(stats.length).toBeGreaterThanOrEqual(30);
    expect(validArsenal(a, 0)).toBe(true);
  });
  it('retains old blueprints and run data and grants starter gear once', () => {
    const old = { ...fresh(), arsenal: undefined, run: newRun('campaign', 'striker', 10) };
    old.city.parts = [1, 2, 0];
    old.city.fit = [0, 1, -1];
    old.run.claimed = ['campaign:1'];
    const p = importSave(JSON.stringify(old));
    const q = importSave(JSON.stringify(p));
    expect(q.city).toEqual(old.city);
    expect(q.run).toEqual(old.run);
    expect(q.arsenal.items).toHaveLength(1);
  });
  it('protects fitted, favorite and locked gear across ships and rejects partial sales', () => {
    const a = fresh().arsenal,
      g = a.items[0],
      h = make(a, 3, 4, new RNG(3));
    mount(a, 2, g);
    expect(dismantle(a, [g.id, h.id])).toBe(false);
    mount(a, 2, g);
    g.lock = true;
    expect(dismantle(a, [g.id])).toBe(false);
    g.lock = false;
    g.star = true;
    expect(dismantle(a, [g.id])).toBe(false);
    expect(dismantle(a, [h.id, h.id])).toBe(true);
    expect(a.shards).toBe(20);
    expect(dismantle(a, [h.id])).toBe(false);
  });
  it('rerolls to a new stat, improves base, caps enhancements, checks shard balance', () => {
    const p = fresh(),
      a = p.arsenal;
    const g = craft(p, 2, 44)!;
    expect(catalog[g.model].slot).toBe(2);
    const before = attributes(g)[0].amount,
      old = g.rolls[0];
    expect(reroll(a, g, 0, new RNG(9))).toBe(true);
    expect(g.rolls[0]).not.toBe(old);
    expect(enhance(a, g)).toBe(false);
    a.shards = 500;
    for (let i = 0; i < 10; i++) expect(enhance(a, g)).toBe(true);
    expect(enhance(a, g)).toBe(false);
    expect(attributes(g)[0].amount).toBeGreaterThan(before);
  });
  it('applies two and four piece bonuses and isolates daily and other ships', () => {
    const p = fresh(),
      a = p.arsenal;
    for (const model of [0, 31, 26, 21]) mount(a, 0, make(a, model, 2, new RNG(9)));
    const kit = loadout(p, 'guardian');
    expect(kit.counts[0]).toBe(4);
    expect(kit.mods[0]).toBeGreaterThanOrEqual(4);
    expect(kit.mods[33]).toBeGreaterThanOrEqual(18);
    expect(loadout(p, 'guardian', true).mods.every((n) => !n)).toBe(true);
    expect(loadout(p, 'striker').models.size).toBe(0);
  });
  it('pays once per clear, clamps levels and bounds both pity counters over 2000 rolls', () => {
    const p = fresh();
    p.run = newRun('endless', 'guardian', 32);
    for (let i = 1; i <= 2000; i++) {
      p.run.stage = i;
      const { dry, rare } = p.arsenal;
      expect(awardStage(p)).toBe(true);
      const t = catalog[salvage(p).model];
      if (dry === 19) expect(t.grade).toBeGreaterThanOrEqual(4);
      if (i % 5 === 0 || rare === 4) expect(t.grade).toBeGreaterThanOrEqual(2);
      expect(awardStage(p)).toBe(false);
    }
    expect(p.arsenal.items.length).toBe(2001);
    expect(validate(p)).toBe(true);
  });
  it('caps pilot at 100 with 99 refundable points and checks skill ranks', () => {
    const p = fresh();
    expect(train(p, 0)).toBe(false);
    p.xp = 50000;
    expect(level(p.xp)).toBe(100);
    for (let i = 0; i < 20; i++) for (let j = 0; j < 6; j++) train(p, i);
    expect(spent(p.arsenal)).toBe(99);
    expect(validate(p)).toBe(true);
    expect(reset(p.arsenal)).toBe(true);
    expect(spent(p.arsenal)).toBe(0);
    expect(p.arsenal.shards).toBe(13);
  });
  it('rejects dangling IDs, duplicate IDs and slot mismatch', () => {
    const p = fresh(),
      a = p.arsenal;
    a.mounts[0][0] = 9;
    expect(validate(p)).toBe(false);
    a.mounts[0][0] = 0;
    a.mounts[0][1] = 1;
    expect(validate(p)).toBe(false);
    a.mounts[0][1] = 0;
    a.items.push(a.items[0]);
    expect(validate(p)).toBe(false);
  });
});
