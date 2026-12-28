// IDs are persisted in contracts and salvage. Append, never reorder.
export const titans = [
  ['Siege Carrier', 'Break hull • intercept fighter waves', 'Keel', 0x62ddff, 5, 0],
  ['Furnace Engine', 'Shatter coolant drums • avoid heat lanes', 'Cinder', 0xff833d, 10, 0],
  ['Coil Serpent', 'Shed the links • dodge tracking arcs', 'Arc', 0x6effdd, 15, 0],
  ['Citadel Prime', 'Split the fortress • watch laser lanes', 'Bastion', 0xffce59, 20, 0],
  ['Leviathan Array', 'Cut the fins • evade crossing salvos', 'Tide', 0x449aff, 10, 38],
  ['The Hollow Swarm', 'Break brood sacs • suppress hatchlings', 'Chitin', 0xaeff52, 10, 40],
  ['Singularity Warden', 'Destroy anchors • resist the pull', 'Rift', 0xc48aff, 15, 46],
  ['The Ascendant', 'Break the crown • alternating volleys', 'Halo', 0xffec94, 20, 54],
  ['Picket Lance', 'Miniboss • take out the single lock', 'Scout', 0x7ebcff, 5, 14],
  ['Red Tribunal', 'Elite • three seals and rapid fire', 'Edict', 0xff436b, 15, 44],
  ['Null Choir', 'Secret • shifting wings and gravity', 'Echo', 0xf18aff, 20, 50],
] as const;
export function bossIndex(stage: number, id?: number) {
  return id ?? (stage % 5 === 0 ? (stage / 5 - 1) % 4 : -1);
}
export function signature(i: number) {
  return titans[i][2];
}
export const motifs = [
  [0, 3, 7, 10, 12, 7, 3, 5],
  [0, 1, 6, 5, 0, 8, 6, 1],
  [12, 10, 3, 7, 15, 12, 7, 2],
  [0, 7, 14, 12, 5, 10, 7, 3],
  [0, 5, 8, 14, 17, 14, 8, 5],
  [7, 1, 7, 3, 8, 1, 10, 3],
  [0, 6, 13, 7, 12, 6, 1, 7],
  [0, 4, 11, 16, 19, 14, 11, 7],
  [0, 7, 5, 3, 7, 10, 5, 2],
  [3, 6, 0, 9, 3, 12, 6, 9],
  [12, 1, 8, 6, 13, 0, 6, 8],
];

// One-battle contracts skip all the upgrade drafts leading up to the boss.
export function huntKit(stage: number) {
  return { damage: stage === 20 ? 4 : 2, charge: 1, shield: 3 };
}
