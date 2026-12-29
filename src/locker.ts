import {encounter} from './frontiers';
import {signature} from './titans';
import {
  attributes,
  catalog,
  craft,
  dismantle,
  enhance,
  equipped,
  families,
  grades,
  level,
  loadout,
  mount,
  removable,
  reroll,
  reset,
  setKeys,
  slots,
  spent,
  stats,
  tint,
  train,
  traits,
  trees,
  units,
  value,
  weights,
} from './arsenal';
import type { Gear } from './arsenal';
import { fleet, ships } from './city';
import { RNG } from './sim';
import type { Progress } from './types';
import { audio } from './audio';
import './locker.css';

// Brushed housings with a different outline per slot and a radial engraving per series.
const chassis = [
  'M21 7H43L56 20V44L43 57H21L8 44V20Z',
  'M8 14H20L24 5H40L44 14H56L51 46L41 39L37 60H27L23 39L13 46Z',
  'M6 16L32 4L58 16L53 39L32 60L11 39Z',
  'M6 5H21L25 18H39L43 5H58L54 47L42 58L38 47H26L22 58L10 47Z',
  'M4 16L19 6L32 12L45 6L60 16L54 48L32 58L10 48Z',
  'M6 12H25L30 5H48L58 16V49L42 59H15L6 48Z',
];
export function art(g: Gear) {
  const t = catalog[g.model],
    color = tint[t.grade],
    edges = 3 + Math.floor(t.id / 6);
  const rim = Array.from(
    { length: edges },
    (_, i) => `<path transform="rotate(${(i * 360) / edges} 32 32)" d="M30 14h4l-1 6h-2z" fill="${color}"/>`,
  ).join('');
  const body = chassis[t.slot];
  return `<svg class="part" viewBox="0 0 64 64" aria-hidden="true" style="color:${color}">
    <path d="${body}" fill="#344b62" stroke="currentColor" stroke-width="1.6"/>
    <path d="${body}" transform="translate(5 5) scale(.84)" fill="#101e31" stroke="#829aa9"/>
    <path d="M15 18h8l9-6 9 6h8M15 43h8l9 6 9-6h8" stroke="#4c677e" stroke-width="3" fill="none"/>
    <circle cx="32" cy="32" r="18" fill="#061321" stroke="#688392"/>
    ${rim}<circle cx="32" cy="32" r="10" fill="#193446" stroke="currentColor"/>
    <path d="M32 23l6 9-6 9-6-9z" fill="currentColor" transform="rotate(${t.set * 30} 32 32)"/>
    <path d="M29 31l3-5 2 5z" fill="white"/></svg>`;
}
function desc(g: Gear) {
  const t = catalog[g.model];
  return `<div class="spec" style="--metal:${tint[t.grade]}">${art(g)}<div><small>${grades[t.grade]} · LV ${g.level} · +${g.plus}</small>
    <h3>${g.seal===undefined?'':signature(g.seal)+' · '}${t.name}</h3>${families[t.set]} / ${slots[t.slot]}</div></div>
    ${attributes(g)
      .map(({ key, amount }) => `<div class="stat">${stats[key]} <b>+${amount}${units(key)}</b></div>`)
      .join('')}
    ${traits[t.id] ? '<p class="trait">' + traits[t.id][1] + '</p>' : ''}`;
}
function comparison(p: Progress, ship: number, g: Gear) {
  const mounts = p.arsenal.mounts.map((m) => m.slice());
  mounts[ship][catalog[g.model].slot] = g.id;
  const before = loadout(p, ships[ship]).mods;
  const after = loadout({ ...p, arsenal: { ...p.arsenal, mounts } }, ships[ship]).mods;
  const lines = after
    .map((v, i) => {
      const diff = Math.round((v - before[i]) * 10) / 10;
      return !diff
        ? ''
        : `<div class="stat">${stats[i]}<strong class="${diff > 0 ? 'gain' : 'loss'}">${diff > 0 ? '+' : ''}${diff}${units(i)}</strong></div>`;
    })
    .join('');
  return '<h4>CHANGE IF FITTED · INCLUDES SETS</h4>' + (lines || 'No stat change');
}
export function reveal(p: Progress, g: Gear, ship: number) {
  const t = catalog[g.model],
    old = p.arsenal.items.find((x) => x.id === p.arsenal.mounts[ship][t.slot]);
  return `<div class="drop grade${t.grade}" style="--metal:${tint[t.grade]}">
    <small>SALVAGE · +${encounter(p.run!)>=0 ? 6 : 2} SHARDS</small>
    <details><summary>${art(g)}<span>${grades[t.grade]} · LV ${g.level}<b>${g.seal===undefined?'':signature(g.seal)+' · '}${t.name}</b>${slots[t.slot]}</span><small>INFO ＋</small></summary>
    ${desc(g)}<em>${t.story}</em>${comparison(p, ship, g)}
    <p>${old ? 'Replaces ' + catalog[old.model].name + ' · Old gear stays in inventory' : 'Empty mount'}</p></details>
    <button data-fit-now="${g.id}" data-vessel="${ship}">Equip on ${ships[ship]}</button></div>`;
}
type Display = (content: string) => void;
export function locker(p: Progress, screen: Display, save: () => void, back: () => void, selected?: Gear) {
  const a = p.arsenal;
  let ship = Math.max(0, fleet(p).indexOf(p.selectedShip)),
    slot = -1,
    grade = -1,
    order = 0,
    page = 0,
    tab = 0,
    tree = 0;
  const btn = (id: string, label: string, disabled = false, style = '') =>
    `<button data-gear="${id}" ${disabled ? 'disabled' : ''} class="${style}">${label}</button>`;
  const select = (name: string, list: readonly string[], current: number, all = '') =>
    `<select aria-label="${name}" data-sort="${name}">${all ? `<option value="-1">${all}</option>` : ''}${list.map((x, i) => `<option value="${i}" ${i === current ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
  function draw() {
    const row = a.mounts[ship],
      build = loadout(p, ships[ship]),
      points = level(p.xp) - 1 - spent(a);
    const items = a.items.filter(
      (g) => (slot < 0 || catalog[g.model].slot === slot) && (grade < 0 || catalog[g.model].grade === grade),
    );
    const priority = (g: Gear) =>
      [g.id, catalog[g.model].grade, g.level, Number(g.star || false), Number(equipped(a, g.id))][order];
    items.sort((x, y) => priority(y) - priority(x) || y.id - x.id);
    const bulk = items.filter((g) => catalog[g.model].grade < 2 && removable(a, g));
    page = Math.min(page, Math.max(0, Math.ceil(items.length / 12) - 1));
    let content = '';
    if (tab === 0 && !selected) {
      content = `<div class="gear-head">${select('Ship', fleet(p), ship)} <span>${row.filter(Boolean).length}/6 fitted</span></div>
            <div class="mounts">${slots
              .map((name, i) => {
                const g = a.items.find((x) => x.id === row[i]);
                return btn(
                  'mount:' + i,
                  (g ? art(g) : '<span>＋</span>') + '<small>' + name.split(' ')[0] + '</small>',
                  false,
                  slot === i ? 'active' : '',
                );
              })
              .join('')}</div>
            <div class="filters">${select('Slot', slots, slot, 'All slots')}${select('Grade', grades, grade, 'All grades')}${select('Sort', ['Newest', 'Rarity', 'Level', 'Favorites', 'Equipped'], order)}</div>
            <div class="stash">${
              items
                .slice(page * 12, page * 12 + 12)
                .map((g) => {
                  const t = catalog[g.model];
                  return btn(
                    'item:' + g.id,
                    `<div style="color:${tint[t.grade]}">${art(g)}<small>${grades[t.grade]} · ${g.level}</small>${g.seal===undefined?'':signature(g.seal)+' · '}${t.name} +${g.plus}</div><small>${row.includes(g.id) ? 'FITTED' : equipped(a, g.id) ? 'IN USE' : ''}${g.lock ? ' ◆' : ''}${g.star ? ' ★' : ''}</small>`,
                  );
                })
                .join('') || '<p>No matching gear.</p>'
            }</div>
            ${items.length > 12 ? btn('prev', '‹', !page) + ' ' + (page + 1) + ' / ' + Math.ceil(items.length / 12) + ' ' + btn('next', '›', (page + 1) * 12 >= items.length) : ''}
            <p>${items.length} item${items.length === 1 ? '' : 's'} · Rare or better in ≤ ${5 - a.rare} clears · Legendary or better in ≤ ${20 - a.dry}</p>
            ${btn('bulk', 'Dismantle filtered Common + Uncommon (' + bulk.length + ')', !bulk.length)}
            <p>Fitted, locked ◆ and favorite ★ items are protected. Bulk actions include every filtered page.</p>`;
    } else if (tab === 0 && selected) {
      const g = selected,
        t = catalog[g.model],
        old = a.items.find((x) => x.id === row[t.slot]);
      content = `<div class="gear-head">${btn('list', '‹ Inventory')}${select('Ship', fleet(p), ship)}</div>
            ${desc(g)}<p><em>${t.story}</em></p>
            <div class="gear-buttons">${btn('fit', old === g ? 'Unequip' : 'Equip', false, 'primary')}${btn('lock', g.lock ? 'Unlock' : 'Lock')}${btn('star', g.star ? '★ Saved' : '☆ Favorite')}</div>
            <p>${old === g ? 'Fitted to ' + ships[ship] : old ? 'Currently fitted' : 'Empty slot'}</p>
            ${old && old !== g ? desc(old) : ''}
            ${old !== g ? comparison(p, ship, g) : ''}
            <h4>WORKBENCH · ${a.shards} SHARDS</h4>
            ${btn('plus', g.plus >= 10 ? 'Maximum +10' : 'Enhance · ' + (4 + g.plus), g.plus >= 10 || a.shards < 4 + g.plus)}
            ${g.rolls.map((key, i) => btn('roll:' + i, 'Reroll ' + stats[key] + ' · 3', a.shards < 3 || !!g.lock)).join('')}
            <p>${families[t.set]} · ${build.counts[t.set]} fitted · 2 pieces grant ${stats[setKeys[t.set][0]]}, 4 grant ${stats[setKeys[t.set][1]]}.</p>
            ${btn('scrap', 'Dismantle · +' + value(g), !removable(a, g), 'danger')}`;
    } else if (tab === 1) {
      const cost = 14 - p.city.levels[3];
      content = `<h3>Fabricate equipment</h3><p>Choose a slot. Item level matches pilot level. Factory ranks lower the cost and raise minimum quality to Rare at rank 3. 10% chance of Epic.</p>
            <div class="craft">${slots.map((x, i) => btn('craft:' + i, art({ model: i + 6, id: 0, level: 1, rolls: [], plus: 0 }) + x + ' · ' + cost, a.shards < cost)).join('')}</div>
            <p>Earn shards by clearing stages or dismantling gear. Legendary and Mythic items drop in battle.</p>`;
    } else if (tab === 2) {
      content = `${select('Ship', fleet(p), ship)}<h3>Active bonuses</h3>
            ${build.mods.map((v, k) => (v ? `<div class="stat">${stats[k]}<b>+${v}${units(k)}</b></div>` : '')).join('') || '<p>Equip gear or train a skill to gain bonuses.</p>'}
            <h4>SET BONUSES · 2 / 4 PIECES</h4>${families.map((name, i) => `<p><b>${name} · ${build.counts[i]}/6</b><br>${setKeys[i].map((k, j) => (build.counts[i] >= 2 + 2 * j ? '✓ ' : '') + stats[k] + ' +' + weights[k] * (4 + 2 * j) + units(k)).join(' / ')}</p>`).join('')}`;
    } else {
      content = `<h3>Level ${level(p.xp)} / 100 · ${points} points</h3>
            <p>${p.xp} XP · ${level(p.xp) < 100 ? 120 - (p.xp % 120) + ' to next level' : 'Maximum level'}. Earn one point per level. Each skill has five ranks.</p>
            <div class="branches">${trees.map((x, i) => btn('tree:' + i, x, false, tree === i ? 'active' : '')).join('')}</div>
            ${Array.from({ length: 5 }, (_, j) => {
              const i = 5 * tree + j;
              return `<div class="skill">${stats[i]}<small>+${weights[i]}${units(i)} per rank</small>${btn('train:' + i, a.skills[i] + '/5 ＋', !points || a.skills[i] >= 5)}</div>`;
            }).join('')}
            ${btn('reset', 'Refund all points · 5 shards', !spent(a) || a.shards < 5)}`;
    }
    screen(`<section class="locker ${p.settings.reducedMotion ? 'quiet' : ''}"><div class="gear-head">${btn('back', '‹ Home')}<b>ARSENAL</b><span>${a.shards} shards</span></div>
        <nav>${['Gear', 'Forge', 'Stats', 'Pilot'].map((x, i) => btn('tab:' + i, x, false, tab === i ? 'active' : '')).join('')}</nav>
        ${content}<p>Bonuses apply on stage entry. Daily Challenge uses standard gear.</p></section>`);
    document.querySelectorAll<HTMLSelectElement>('[data-sort]').forEach(
      (el) =>
        (el.onchange = () => {
          const n = Number(el.value);
          switch (el.dataset.sort) {
            case 'Ship':
              ship = n;
              break;
            case 'Slot':
              slot = n;
              break;
            case 'Grade':
              grade = n;
              break;
            case 'Sort':
              order = n;
          }
          page = 0;
          draw();
        }),
    );
    document.querySelectorAll<HTMLButtonElement>('[data-gear]').forEach(
      (el) =>
        (el.onclick = () => {
          const [key, arg] = el.dataset.gear!.split(':'),
            i = Number(arg),
            g = selected;
          let changed = false;
          switch (key) {
            case 'back':
              return back();
            case 'list':
              selected = undefined;
              break;
            case 'tab':
              tab = i;
              selected = undefined;
              break;
            case 'tree':
              tree = i;
              break;
            case 'prev':
              page--;
              break;
            case 'next':
              page++;
              break;
            case 'mount':
              selected = a.items.find((x) => x.id === row[i]);
              if (!selected) {
                slot = i;
                grade = -1;
                page = 0;
              }
              break;
            case 'item':
              selected = a.items.find((x) => x.id === i);
              break;
            case 'train':
              changed = train(p, i);
              break;
            case 'reset':
              if (confirm('Refund all skill points for 5 shards?')) changed = reset(a);
              break;
            case 'craft':
              selected = craft(p, i, random());
              changed = !!selected;
              tab = 0;
              slot = grade = -1;
              break;
            case 'fit':
              if (g) changed = mount(a, ship, g);
              break;
            case 'lock':
              if (g) {
                g.lock = !g.lock;
                changed = true;
              }
              break;
            case 'star':
              if (g) {
                g.star = !g.star;
                changed = true;
              }
              break;
            case 'plus':
              if (g) changed = enhance(a, g);
              break;
            case 'roll':
              if (g) changed = reroll(a, g, i, new RNG(random()));
              break;
            case 'bulk':
            case 'scrap': {
              const list = key === 'bulk' ? bulk : g ? [g] : [];
              if (
                confirm(
                  'Permanently dismantle ' +
                    (key === 'bulk' ? list.length + ' filtered items' : catalog[list[0].model].name) +
                    ' for ' +
                    list.reduce((v, x) => v + value(x), 0) +
                    ' shards?',
                )
              ) {
                changed = dismantle(
                  a,
                  list.map((x) => x.id),
                );
                selected = undefined;
              }
            }
          }
          draw();
          if (changed) {
            save();
            audio.cue('scrap');
          }
        }),
    );
  }
  draw();
}
