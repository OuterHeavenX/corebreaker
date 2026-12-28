import type { Progress, RunState, ShipId } from './types';
import { ships, colors } from './city';
import { UPGRADES } from './data';

export const hulls: Record<ShipId, [string, string, string]> = {
  guardian: [
    'Fortress Protocol',
    'A shield wall covers the lower arena for 9s.',
    'Perfect returns repair 1 shield.',
  ],
  striker: [
    'Orbital Barrage',
    'Six artillery strikes prioritize your last target.',
    'Precision returns charge the core.',
  ],
  magnetar: [
    'Gravitational Collapse',
    'Pull in pickups and suspend enemy fire for 6s.',
    'Wider pickup field.',
  ],
  phantom: ['Mirror Division', 'Twin wings reflect cores for 8s.', 'Perfect returns extend combos.'],
  titan: [
    'Cataclysm',
    'Enlarge all cores and rupture armor for 7s.',
    'Armored targets take 20% more damage.',
  ],
  engineer: [
    'Defense Grid',
    'Twin turrets fire and repair drones restore shield for 7s.',
    'Collect 2 extra scrap per salvage capsule.',
  ],
};
export const recipes = [
  ['Plasma Storm', 'fire', 'lightning', 'Every third impact arcs into nearby targets and ignites them.'],
  ['Shattering Nova', 'ice', 'blast', 'Hit frozen armor to scatter ice fragments in a 90-unit radius.'],
  [
    'Black Hole Swarm',
    'multiball',
    'gravity',
    'Multiple cores create wells that pull targets and pickups inward.',
  ],
  ['Orbital Railgun', 'laser', 'pierce', 'Every second precision impact fires a penetrating vertical beam.'],
  [
    'Tesla Barrier',
    'shield',
    'lightning',
    'Shots striking your ship and cores hitting a barrier discharge lightning.',
  ],
  ['Meteor Shower', 'fire', 'multiball', 'Secondary cores trail fire and explode on impact.'],
  ['Absolute Zero', 'gravity', 'ice', 'Every fourth impact freezes a cluster and cracks armor.'],
  ['Bomber Squadron', 'drone', 'blast', 'Drones bomb your marked target every fifth hit.'],
  ['Supernova', 'fire', 'charge', 'Fully charged hits release a large blast.'],
  ['Void Reaper', 'gravity', 'crit', 'Critical hits open a damaging void and attract pickups.'],
  ['Chain Reaction', 'lightning', 'blast', 'Direct kills on electrified targets detonate.'],
  [
    'Solar Eclipse',
    'fire',
    'gravity',
    'Every fourth strike creates a miniature sun that pulls targets and burns them.',
  ],
  ['Prism Lance', 'ice', 'laser', 'Every third strike fires a freezing crossbeam.'],
  ['Salvage Orbit', 'drone', 'gravity', 'Collect scrap to send a drone strike at the last target.'],
  ['Seismic Echo', 'kinetic', 'blast', 'Every third return primes a blast on the next direct hit.'],
  ['Pulse Foundry', 'charge', 'shield', 'Charged impacts restore shield and send out a pulse.'],
] as const;
export const mastery = (p: Progress, id: ShipId) =>
  Math.min(10, Math.floor((p.flights?.[ships.indexOf(id)] ?? 0) / 3));
export function creditFlight(p: Progress) {
  const i = ships.indexOf(p.run!.ship);
  const flights = (p.flights ??= ships.map(() => 0));
  flights[i]++;
}
export const finishes = ['Standard', 'Ember', 'Aurora', 'Pearl'];
export function paint(p: Progress, id: ShipId) {
  const n = p.finishes?.[ships.indexOf(id)] ?? 0;
  return n ? [0, 0xff864b, 0x50ffba, 0xe5ebff][n] : colors[p.city.paint ?? 0];
}
export function needs(i: number) {
  const [, first, second] = recipes[i];
  return [first, second].map((key) => ({
    key,
    rank: key === 'charge' && i === 8 ? 2 : 1,
    upgrade: UPGRADES.find((u) => u.id === key),
  }));
}
export function missing(r: RunState, i: number) {
  return needs(i).filter(({ key, rank, upgrade }) =>
    upgrade ? (r.upgrades[key] ?? 0) < rank : !r.elements.some((x) => x === key),
  );
}
export function ready(r: RunState) {
  if (r.stage < 2 || (r.evolved?.length ?? 0) >= 2) return [];
  return recipes.map((_, i) => i).filter((i) => !r.evolved?.includes(i) && !missing(r, i).length);
}
export function activate(p: Progress, i: number) {
  const r = p.run!;
  if (r.phase !== 'evolve' || !ready(r).includes(i)) return false;
  (r.evolved ??= []).push(i);
  if (!p.discoveries?.includes(i)) (p.discoveries ??= []).push(i);
  return true;
}
export function pathOffer(r: RunState, i?: number) {
  if (i === undefined || r.mode === 'daily' || r.evolved?.includes(i)) return;
  const needed = missing(r, i);
  if (r.elements.length === 2 && needed.some((x) => !x.upgrade)) return;
  const u = needed.find((x) => x.upgrade)?.upgrade;
  if (!u) return;
  if (u.prereq?.startsWith('element-') && !r.elements.some((e) => 'element-' + e === u.prereq)) return;
  return u;
}
export const recipeId = (i: number) => Number.isInteger(i) && i >= 0 && i < recipes.length;
export function validFlight(p: Progress) {
  const list = (arr: number[] | undefined, max: number) =>
    arr === undefined ||
    (Array.isArray(arr) && arr.length <= max && new Set(arr).size === arr.length && arr.every(recipeId));
  const perShip = (arr: number[] | undefined, max: number) =>
    arr === undefined ||
    (Array.isArray(arr) &&
      arr.length === 6 &&
      arr.every((n) => Number.isSafeInteger(n) && n >= 0 && n <= max));
  return (
    list(p.discoveries, 16) &&
    list(p.run?.evolved, 2) &&
    perShip(p.flights, Number.MAX_SAFE_INTEGER) &&
    perShip(p.finishes, 3) &&
    (p.tracked === undefined || recipeId(p.tracked))
  );
}
