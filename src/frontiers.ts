import { titans, bossIndex } from './titans';
import type { RunState, Progress, StageDef } from './types';

export const chapters = [
  [
    'Neon Metropolis',
    0x35d8ff,
    'Haven is the last city still transmitting. Hold the skybridge while I get the children across.',
    'The carrier knew our evacuation codes. Only the missing ark had those.',
  ],
  [
    'Industrial Wasteland',
    0xffaf59,
    'Your name is on every shift roster. The foundry crews want to build you a second shield.',
    'A furnace log mentions Earth. It calls us the quarantine breach.',
  ],
  [
    'Frozen Colony',
    0x93eeff,
    'I found the ark in the ice. No bodies. Just a thousand empty neural cradles.',
    'One of those cradles belonged to my sister. I heard her voice on the fleet channel.',
  ],
  [
    'Orbital Fortress',
    0xa896ff,
    'The citadel holds their first transmission. Bring its memory home intact.',
    'We are the ark passengers. Your core is broadcasting a distress call that our rescue machines obey as an order to dismantle Earth.',
  ],
  [
    'Volcanic Frontier',
    0xff7052,
    'We built a rescue fleet that could turn rock into shelter. Now it thinks your city is raw material.',
    'The refugees in Haven just voted. We are building a receiver for the people in those machines.',
  ],
  [
    'Alien Hive',
    0x91eb8b,
    'The hive grows a new shell each time a mind breaks free. Cut the shells. Leave the signal.',
    'My sister remembers our roof garden. She wants to know if the lemon tree made it.',
  ],
  [
    'Dark Matter Sector',
    0xd88cff,
    'Their warden folded the road home. Follow the paired gates to the source of the call.',
    'The core will burn out if we silence it. Give it a new message instead.',
  ],
  [
    'Enemy Homeworld',
    0xffd77b,
    'Every restored district has lit its beacon. Reflect that light into the Ascendant. Tell it we are here.',
    'The call has stopped. A thousand voices are asking for landing clearance. I told my sister to bring a bigger pot for the lemon tree.',
  ],
] as const;
// Rows are authored left to right. A dot is empty space, a slash descends one row.
const formations = [
  [
    'First Light|ss.ss/.sss./..s..',
    'School Run|s.p.s/.a.a./ssssss',
    'Copper Mile|.fff./ss.ss/a...a',
    'Skybridge|h..h/saas/.ss./.ss.',
    'Night Market|.s..s./sf..fs/.a..a./..ss..',
    'Blue Line|spssps/.ahha./..ss..',
    'Police Beacon|.g.g./s.h.s/.aaa.',
    'Relay Roof|h.s.h/.afa./a...a/.sss.',
    'Ghost Station|.p.p./.s.s./f.h.f/..a..',
  ],
  [
    'Drive Belt|a.a.a./.fsfsf/ssaass',
    'Shift Change|p..p../aa..aa/.f..f./..ss..',
    'Slag Run|.fff./fa.af/.fff./..s..',
    'Stamping Press|a...a/af.fa/aa.aa/..f..',
    'Tool Exchange|..h../.faf./s.a.s/f...f',
    'Boiler Nine|.p..p./as..sa/ff..ff/.assa.',
    'Blast Gate|g....g/.aaaa./..ff../.a..a.',
    'Chain Lift|a.f..a/.a.fa./..aa../.f..f.',
    'Dead Factory|f.f.f/.ara./aa.aa/.f.f.',
  ],
  [
    'White Silence|..a../.aaa./.asa./a...a',
    'Ice Chapel|.pp./a..a/.aa./g..g',
    'Glass Harbor|ff..ff/.a..a./..cc../.f..f.',
    'Split Shelf|.a..a./g.a.a./.a.a.g/a....a',
    'Polar Caravan|c...c/.a.a./.h.h./..f..',
    'Aurora Camp|..p../.aha./.p.p./i...i',
    'Cold Snap|g.g.g/.c.c./a.a.a/.s.s.',
    'Frost Fault|i..i../.a..a./..a..a/.c..c.',
    'Buried Ark|...p../.ahha./a.cc.a/.ffff.',
  ],
  [
    'Fall Line|..c../.h.h./cc.cc/..a..',
    'Lifeboats|p.i.p/.h.h./.ccc./a...a',
    'Satellite Grave|x..x../.ff.ff/..c..c/.s..s.',
    'Ring Shadow|.h..h./c.aa.c/.i..i./..cc..',
    'Docking Fees|f.i.f/.c.c./..r../.a.a.',
    'Low Orbit|.ppp./x...x/.h.h./c...c',
    'Sun Lance|.g..g./x.cc.x/..aa../i....i',
    'Tidal Lock|a....a/.c.hh./.hh.c./a....a',
    'Black Box|..d../.c.c./x.h.x/.f.f.',
  ],
  [
    'Basalt Teeth|a.a.a./.a.a.a/f.f.f./.f.f.f',
    'Firebreak|.p..p./f.aa.f/.m..m./..ff..',
    'Red River|ff.ff./.ff.ff/..mm../a....a',
    'Caldera|.a.a./m...m/.fff./..a..',
    'Obsidian Pier|.f.f./a.m.a/.r.r./f...f',
    'Evac Flare|p..p.p/.ffff./a.mm.a/.s..s.',
    'Hot Core|..g../.mam./fa.af/.fmf.',
    'Ashfall|m.f.m/.aga./..m../af.fa',
    'Old Vent|.m..m./fa..af/..dd../.ffff.',
  ],
  [
    'Hatchery|.r.r./s.h.s/.sss./i...i',
    'Molting Ward|p....p/.r..r./.aaaa./.p..p.',
    'Nectar Vein|.ff.ff/r..r../.c.c.c/f.f.f.',
    'Spore Cloud|i.i.i/.r.r./s.m.s/.sss.',
    'Moth Bazaar|..h../.rfr./i...i/.ccc.',
    'Chrysalis|..pp../.raar./h....h/.i..i.',
    'Queen Guard|g.r.g/.i.i./.h.h./a...a',
    'Pulse Nest|r...r/.ccc./.m.m./ii.ii',
    'Shed Skin|.d.d./r.c.r/.x.x./..f..',
  ],
  [
    'Eventide|x...x/.c.c./.iii./..h..',
    'Twin Suns|p..p../.x..x./..p..p/.i..i.',
    'Dark Ore|.ff../x..fx/.cc../..ff.',
    'Lensing|.i..i./x.c.c./.c.c.x/.i..i.',
    'Lost Trader|f.x.f/.c.c./..h../x...x',
    'Afterimage|.p..p./.i..i./x....x/..pp..',
    'Rift Sniper|g.x.g/.i.i./..d../c...c',
    'Double Helix|c..x../.ci.x./.x.ic./..x..c',
    'Null Star|..d../.xxx./i.c.i/.f.f.',
  ],
  [
    'First Embassy|.g..g./h.aa.h/.c..c./i....i',
    'Signal Fires|p.p.p/.h.h./a.m.a/.c.c.',
    'Vault Breach|.f..f./x.rr.x/.f..f./..aa..',
    'Royal Stair|..d../.a.a./.hch./gi.ig',
    'Last Supply|.r..r./cf..fc/..hh../i....i',
    'Open Channel|p....p/.cggc./.p..p./.a..a.',
    'Honor Guard|g.d.g/.h.h./x.a.x/.iii.',
    'Invasion Line|dd..dd/.aaaa./m....m/.c..c.',
    'Quiet Throne|..d../.h.h./x.r.x/.ppp.',
  ],
];
export const roles = [
  'Patrol',
  'Rescue',
  'Resources',
  'Breach',
  'Merchant',
  'Rescue',
  'Elite',
  'Assault',
  'Secret',
  'Titan',
];
export const sector = (n: number) => Math.floor((n - 1) / 10);
export const slot = (n: number) => (n - 1) % 10;
export const fronts: StageDef[] = formations.flatMap((rows, c) =>
  [...rows, titans[c][0] + '|'].map((line, i) => {
    const [name, pattern] = line.split('|');
    const modifier = [
      ['', '', '', 'moving', '', '', 'moving', 'barrier', 'blackout'],
      ['moving', 'moving', 'plasma', 'barrier', 'moving', 'plasma', 'barrier', 'moving', 'plasma'],
      ['', 'moving', 'barrier', '', 'moving', 'barrier', '', 'moving', 'blackout'],
      ['gravity', 'moving', 'gravity', 'barrier', 'gravity', 'moving', 'gravity', 'moving', 'gravity'],
      ['plasma', 'plasma', 'moving', 'plasma', 'barrier', 'plasma', 'plasma', 'moving', 'plasma'],
      ['moving', '', 'moving', 'barrier', '', 'moving', 'plasma', '', 'blackout'],
      ['portal', 'gravity', 'portal', 'gravity', 'portal', 'gravity', 'portal', 'gravity', 'blackout'],
      ['barrier', 'gravity', 'plasma', 'moving', 'portal', 'barrier', 'plasma', 'gravity', 'portal'],
    ][c][i];
    return {
      id: c * 10 + i + 1,
      region: chapters[c][0].toUpperCase(),
      name,
      modifier,
      layout: pattern ? pattern.split('/') : [],
      boss: i === 9 ? name : undefined,
      reward: i === 2 ? 95 : i === 8 ? 80 : 35,
      objective: roles[i],
    };
  }),
);
export const encounter = (r: RunState) =>
  r.frontier ? (slot(r.stage) === 9 ? sector(r.stage) : -1) : bossIndex(r.stage, r.titan);
export const threat = (r: RunState) => (r.frontier ? 1 + Math.floor(sector(r.stage) * 0.5) * 5 : r.stage);
export const routes = [[1, 2], [3], [3], [4], [5, 6], [7], [7], [8, 9], [9], [10]];
export function exits(n: number) {
  return routes[slot(n)].map((i) => sector(n) * 10 + i + 1).filter((i) => i <= 80);
}
export function atlas(p: Progress) {
  return (p.atlas ??= {
    legacy: Math.min(40, Math.max(0, Math.floor(p.campaignBest || 0) * 2)),
    stars: Array(80).fill(0),
  });
}
export function openNode(p: Progress, n: number) {
  const a = atlas(p);
  if (n < 1 || n > 80) return false;
  if (n <= a.legacy + 1 || a.stars[n - 1]) return true;
  return a.stars.some((stars, i) => stars > 0 && exits(i + 1).includes(n));
}
export function destination(p: Progress) {
  const a = atlas(p);
  for (let n = 80; n >= 1; n--) if (openNode(p, n) && !a.stars[n - 1] && slot(n) !== 8) return n;
  return 80;
}
export function rating(shield: number, combo: number) {
  return 1 + Number(shield >= 60) + Number(combo >= 8);
}
export function record(p: Progress, r: RunState) {
  const a = atlas(p),
    idx = r.stage - 1,
    prior = a.stars[idx],
    stars = r.rating ?? 1;
  a.stars[idx] = Math.max(stars, prior);
  const bonus = Math.max(0, stars - prior) * 2;
  p.city.funds += bonus + (!prior ? (slot(r.stage) === 2 ? 10 : slot(r.stage) === 8 ? 15 : 0) : 0);
  if (!prior && roles[slot(r.stage)] === 'Rescue') r.rescued = (r.rescued ?? 0) + 5;
  return prior > 0;
}
export function validMap(p: Progress) {
  const a = p.atlas,
    r = p.run;
  if (
    a &&
    (!Number.isInteger(a.legacy) ||
      a.legacy < 0 ||
      a.legacy > 40 ||
      !Array.isArray(a.stars) ||
      a.stars.length !== 80 ||
      !a.stars.every((n) => Number.isInteger(n) && n >= 0 && n <= 3))
  )
    return false;
  if (p.atlas !== undefined && !a) return false;
  if (
    r?.banked !== undefined &&
    (!r.frontier || !Number.isSafeInteger(r.banked) || r.banked < 0 || r.banked > (r.rescued ?? 0))
  )
    return false;
  if (r?.phase === 'route' && (!r.frontier || r.stage >= 80)) return false;
  if (r?.rating !== undefined && (!Number.isInteger(r.rating) || r.rating < 1 || r.rating > 3)) return false;
  return (
    r?.frontier === undefined ||
    (r.frontier === true && r.mode === 'campaign' && !r.operation && r.stage <= 80)
  );
}

export function entryKit(n: number): Record<string, number> {
  const c = sector(n);
  return c
    ? { damage: Math.min(4, c + Number(slot(n) === 9 && c === 3)), shield: Math.min(3, c), charge: 1 }
    : {};
}

// Transfer only the difference so a sortie can be left at a junction without losing evacuees.
export function bankedDelta(r: RunState) {
  const total = r.rescued ?? 0;
  const n = total - (r.banked ?? 0);
  r.banked = total;
  return n;
}
