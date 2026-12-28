import {bossIndex} from './titans';
import { ships } from './city';
import { RNG } from './sim';
import type { Progress, ShipId } from './types';

export const slots = [
  'Core reactor',
  'Primary weapon',
  'Shield generator',
  'Engine',
  'Armor plating',
  'Special module',
];
export const grades = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
export const tint = ['#d2dce7', '#6af3a2', '#69baff', '#ce91ff', '#ffcc59', '#ff6767'];
export const families = ['Solstice', 'Rime', 'Atlas', 'Tempest', 'Vesper', 'Lazarus'];
export const stats = [
  'Core damage',
  'Critical chance',
  'Elemental damage',
  'Armor breach chance',
  'Blast radius',
  'Shield capacity',
  'Stage repairs',
  'Damage resistance',
  'Barrier duration',
  'Shot interception',
  'Perfect damage',
  'Combo window',
  'Precision damage',
  'Paddle width',
  'Surge gain',
  'Pickup reach',
  'Cooldown reduction',
  'Starting Surge',
  'Gear efficiency',
  'Blaster damage',
  'Critical damage',
  'Core velocity',
  'Ship speed',
  'Burn duration',
  'Freeze chance',
  'Arc range',
  'Power duration',
  'Scrap yield',
  'Rescue scrap',
  'Boss damage',
  'Multi-core damage',
  'Charged damage',
  'Kit healing',
  'Blast damage',
  'Power drop chance',
  'Piercing chance',
];
export const trees = ['Offense', 'Defense', 'Precision', 'Technology'];
const nouns = ['Dynamo', 'Lance', 'Bastion', 'Drive', 'Shell', 'Relay'];
const marks = [
  'Cinder',
  'Pilgrim',
  'Sundial',
  'Halcyon',
  'Caldera',
  'Pulsar',
  'Zenith',
  'Mirage',
  'Vanguard',
  'Aphelion',
];
const stories = [
  'Reclaimed from a sunrise collector above Haven.',
  'Its cooling fins still carry frost from the northern convoy.',
  'Forged inside the last working orbital drydock.',
  'Storm pilots once used its hum to navigate blind.',
  'The serial number belongs to a ship that never launched.',
  'Signed by every engineer on the first rescue flight.',
];
export const traits: Record<number, [string, string]> = {
  36: ['Solar Heart', 'Every tenth direct hit detonates a solar blast.'],
  42: ['Event Horizon', 'Perfect returns pull in capsules for three seconds.'],
  41: ['Frostbite Matrix', 'Direct frozen kills scatter ice into nearby targets.'],
  46: ['Phoenix Plating', 'Survive one lethal hit per stage with 25 shield.'],
  54: ['Thunder God', 'Every third precision hit arcs to three targets.'],
};
export const baseKeys = [14, 0, 5, 22, 7, 2];
export const catalog = Array.from({ length: 60 }, (_, id) => {
  const row = Math.floor(id / 6),
    slot = id % 6,
    set = (row + slot) % 6;
  return {
    id,
    slot,
    set,
    grade: [0, 1, 2, 2, 3, 3, 4, 4, 4, 5][row],
    name: traits[id]?.[0] ?? marks[row] + ' ' + nouns[slot],
    story: stories[set],
  };
});
export type Gear = {
  seal?:number;
  id: number;
  model: number;
  level: number;
  plus: number;
  rolls: number[];
  lock?: boolean;
  star?: boolean;
};
export type Arsenal = {
  version: 1;
  next: number;
  items: Gear[];
  mounts: number[][];
  shards: number;
  skills: number[];
  dry: number;
  rare: number;
};
export const armory = (): Arsenal => ({
  version: 1,
  next: 2,
  items: [{ id: 1, model: 0, level: 1, plus: 0, rolls: [10] }],
  mounts: ships.map(() => Array(6).fill(0)),
  shards: 18,
  skills: Array(20).fill(0),
  dry: 0,
  rare: 0,
});
export const level = (xp: number) => Math.min(100, 1 + Math.floor(xp / 120));
export const spent = (a: Arsenal) => a.skills.reduce((x, y) => x + y, 0);
export function train(p: Progress, i: number) {
  if (!(p.arsenal.skills[i] < 5) || spent(p.arsenal) >= level(p.xp) - 1) return false;
  p.arsenal.skills[i]++;
  return true;
}
export function reset(a: Arsenal) {
  if (!spent(a) || a.shards < 5) return false;
  a.shards -= 5;
  a.skills.fill(0);
  return true;
}
export function validArsenal(a: Arsenal, xp: number) {
  const int = (x: number, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(x) && x >= 0 && x <= max;
  if (
    !a ||
    a.version !== 1 ||
    !int(a.next) ||
    a.next < 1 ||
    !int(a.shards) ||
    !int(a.dry, 19) ||
    !int(a.rare, 4) ||
    !Array.isArray(a.items) ||
    !Array.isArray(a.skills) ||
    a.skills.length !== 20 ||
    !a.skills.every((n) => int(n, 5)) ||
    spent(a) > level(xp) - 1 ||
    !Array.isArray(a.mounts) ||
    ![3, ships.length].includes(a.mounts.length)
  )
    return false;
  const ids = new Map<number, number>();
  for (const g of a.items) {
    if (
      !g ||
      !int(g.id, a.next - 1) ||
      !g.id ||
      ids.has(g.id) ||
      (g.seal!==undefined&&!int(g.seal,10)) || !int(g.model, 59) ||
      !int(g.level, 100) ||
      !g.level ||
      !int(g.plus, 10) ||
      !Array.isArray(g.rolls) ||
      g.rolls.length !== 1 + Math.floor(catalog[g.model].grade / 2) ||
      !g.rolls.every((n) => int(n, stats.length - 1)) ||
      new Set(g.rolls).size !== g.rolls.length ||
      [g.lock, g.star].some((v) => v !== undefined && typeof v !== 'boolean')
    )
      return false;
    ids.set(g.id, catalog[g.model].slot);
  }
  return a.mounts.every(
    (row) => Array.isArray(row) && row.length === 6 && row.every((id, i) => id === 0 || ids.get(id) === i),
  );
}
function newRoll(g: Gear, rng: RNG) {
  const keys = stats
    .map((_, i) => i)
    .filter((i) => !g.rolls.includes(i) && baseKeys[catalog[g.model].slot] !== i);
  return rng.pick(keys);
}
export function make(a: Arsenal, model: number, ilvl: number, rng: RNG) {
  const g: Gear = { id: a.next++, model, level: Math.min(100, Math.max(1, ilvl)), plus: 0, rolls: [] };
  for (let i = 0; i <= Math.floor(catalog[model].grade / 2); i++) g.rolls.push(newRoll(g, rng));
  a.items.push(g);
  return g;
}
// Call only inside the claimed-stage transaction. Do not advance the combat RNG.
export function salvage(p: Progress) {
  const a = p.arsenal,
    r = p.run!,
    boss = r.stage % 5 === 0;
  const rng = new RNG(r.seed ^ Math.imul(r.stage, 0x9e3779b9) ^ Math.imul(a.next, 7919));
  const roll = rng.next();
  let grade = roll < 0.008 ? 5 : roll < 0.055 ? 4 : roll < 0.18 ? 3 : roll < 0.41 ? 2 : roll < 0.7 ? 1 : 0;
  grade = Math.max(grade, a.dry >= 19 ? 4 : boss || a.rare >= 4 ? 2 : 0);
  a.dry = grade >= 4 ? 0 : a.dry + 1;
  a.rare = grade >= 2 ? 0 : a.rare + 1;
  a.shards += boss ? 6 : 2;
  const prize=make(
    a,
    rng.pick(catalog.filter((t) => t.grade === grade)).id,
    r.stage + Math.floor(level(p.xp) / 3),
    rng,
  );
  if(boss)prize.seal=bossIndex(r.stage,r.titan);
  return prize;
}
export function craft(p: Progress, slot: number, seed: number) {
  const forge = p.city.levels[3],
    cost = 14 - forge;
  if (!Number.isInteger(slot) || slot < 0 || slot >= 6 || p.arsenal.shards < cost) return;
  p.arsenal.shards -= cost;
  const rng = new RNG(seed),
    row = rng.next() < 0.1 ? 4 : forge >= 3 ? 2 : 1;
  return make(p.arsenal, slot + 6 * row, level(p.xp), rng);
}
export const equipped = (a: Arsenal, id: number) => a.mounts.some((m) => m.includes(id));
export function mount(a: Arsenal, ship: number, g: Gear) {
  if (!a.items.includes(g) || !a.mounts[ship]) return false;
  const slot = catalog[g.model].slot,
    row = a.mounts[ship];
  row[slot] = row[slot] === g.id ? 0 : g.id;
  return true;
}
export const value = (g: Gear) => 2 + catalog[g.model].grade * 2 + g.plus;
export function removable(a: Arsenal, g: Gear) {
  return !g.lock && !g.star && !equipped(a, g.id);
}
export function dismantle(a: Arsenal, ids: number[]) {
  const selected = new Set(ids);
  const removed = a.items.filter((g) => selected.has(g.id) && removable(a, g));
  if (removed.length !== selected.size || !removed.length) return false;
  a.shards += removed.reduce((s, g) => s + value(g), 0);
  a.items = a.items.filter((g) => !selected.has(g.id));
  return true;
}
export function enhance(a: Arsenal, g: Gear) {
  if (!a.items.includes(g) || g.plus >= 10 || a.shards < 4 + g.plus) return false;
  a.shards -= 4 + g.plus;
  g.plus++;
  return true;
}
export function reroll(a: Arsenal, g: Gear, index: number, rng: RNG) {
  if (!a.items.includes(g) || a.shards < 3 || g.rolls[index] === undefined) return false;
  a.shards -= 3;
  g.rolls[index] = newRoll(g, rng);
  return true;
}
export const units = (i: number) => ([5, 6, 15, 17, 28, 32].includes(i) ? '' : '%');
export const weights = [
  1, 0.5, 1, 2, 2, 2, 1, 0.6, 3, 1, 2, 2, 1, 1, 2, 4, 1, 2, 2, 3, 3, 1, 1, 3, 1, 3, 2, 3, 2, 2, 2, 2, 2, 3,
  0.5, 1,
];
export const setKeys = [
  [0, 33],
  [24, 5],
  [7, 13],
  [14, 25],
  [1, 20],
  [6, 9],
];
export function attributes(g: Gear) {
  const t = catalog[g.model],
    scale = 1 + g.plus * 0.09 + g.level * 0.012 + t.grade * 0.18;
  const entries = [baseKeys[t.slot], ...g.rolls];
  if (t.grade >= 4 && !traits[g.model]) entries.push((g.model * 7 + 3) % stats.length);
  if(g.seal!==undefined)entries.push([0,4,10,5,2,6,17,1,3,7,8][g.seal]);
  return entries.map((key, i) => ({ key, amount: Math.round(weights[key] * scale * (i ? 1 : 2) * 10) / 10 }));
}
export function loadout(p: Progress, ship: ShipId, daily = false) {
  const a = p.arsenal,
    row = a.mounts[ships.indexOf(ship)],
    mods = stats.map(() => 0),
    counts = families.map(() => 0);
  const models = new Set<number>();
  const raw = stats.map(() => 0);
  if (!daily) {
    a.skills.forEach((v, i) => (mods[i] += v * weights[i]));
    for (const g of a.items) {
      if (!row.includes(g.id)) continue;
      const t = catalog[g.model];
      counts[t.set]++;
      models.add(g.model);
      for (const { key, amount } of attributes(g)) raw[key] += amount;
    }
    raw.forEach((v, i) => (mods[i] += i === 18 ? v : v * (1 + Math.min(35, mods[18] + raw[18]) / 100)));
    counts.forEach((n, i) =>
      setKeys[i].forEach((k, j) => {
        if (n >= 2 + j * 2) mods[k] += weights[k] * (4 + 2 * j);
      }),
    );
  }
  mods.forEach(
    (v, i) =>
      (mods[i] = Math.min(
        [1, 7, 9, 16, 24, 34, 35].includes(i) ? 15 : i === 21 ? 10 : i === 15 ? 90 : 35,
        Math.round(v * 10) / 10,
      )),
  );
  return { mods, counts, models };
}
