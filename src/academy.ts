import { hulls, mastery, recipes, needs, finishes, paint } from './evolution';
import { ships, fleet } from './city';
import { SHIPS } from './data';
import { SHIP_COLORS } from './gfx';
import type { Progress, RunState, ShipId } from './types';
import './academy.css';

export function ingredients(i: number) {
  const parts = needs(i).map((n) => (n.upgrade?.name ?? n.key.toUpperCase()) + (n.rank > 1 ? ' II' : ''));
  if (i === 3) parts.unshift('KINETIC');
  return parts.join(' + ');
}

export function flightStatus(r: RunState) {
  const names = r.evolved?.map((i) => recipes[i][0]) ?? [];
  return names.length ? '<p class="loadline">ACTIVE · ' + names.join(' / ') + '</p>' : '';
}

export function portrait(p: Progress, ship: ShipId) {
  const i = ships.indexOf(ship),
    color = (paint(p, ship) || SHIP_COLORS[ship]).toString(16).padStart(6, '0');
  const wing = [
    'M8 10H142L131 28L92 23L75 30L58 23L19 28Z',
    'M17 5L75 13L133 5L124 36L102 21L75 28L48 21L26 36Z',
    'M16 9H134L132 23L96 22L75 30L54 22L18 23Z',
    'M11 3L75 14L139 3L130 39L111 23L75 31L39 23L20 39Z',
    'M2 10H148V31L126 33L113 24L75 32L37 24L24 33L2 31Z',
    'M6 8H144V24L129 32L111 22L93 30H57L39 22L21 32L6 24Z',
  ][i];
  return `<svg class="blueprint" viewBox="0 0 150 46" style="color:#${color}" aria-hidden="true">
    <path d="M29 20l7 24 6-24m66 0 6 24 7-24" fill="currentColor"/>
    <path d="${wing}" fill="#193147" stroke="#b8d4e7"/>
    <path d="M19 13H131" stroke="currentColor" stroke-width="4"/>
    <path d="M27 17l48 7 48-7-48 13z" fill="#547086"/>
    ${i === 2 ? '<g stroke="currentColor" stroke-width="3" fill="#051224"><circle cx="18" cy="17" r="10"/><circle cx="132" cy="17" r="10"/></g>' : ''}
    ${i >= 4 ? '<path stroke="currentColor" stroke-width="5" stroke-dasharray="2 3" d="M9 20h15m102 0h15"/>' : ''}
    <path d="M54 19L75 6l21 13-21 8z" fill="#071527" stroke="#9bc0db"/>
    <path d="M64 18L75 10l11 8-11 4z" fill="currentColor"/></svg>`;
}

export function academy(p: Progress, shell: (s: string) => void, persist: () => void, home: () => void) {
  let section = 0,
    idx = Math.max(0, fleet(p).indexOf(p.selectedShip));
  function render(scroll = 0) {
    const id = ships[idx],
      ship = SHIPS[idx],
      [name, desc, passive] = hulls[id];
    const count = p.discoveries?.length ?? 0,
      rank = mastery(p, id);
    const fleetTab = `<div class="selectfleet">${fleet(p)
      .map((x, i) => `<button data-hull="${i}" aria-pressed="${i === idx}">${x}</button>`)
      .join('')}</div>
        ${portrait(p, id)}
        <h2>${ship.name} · M${rank}</h2><p>${p.flights?.[idx] ?? 0} stages cleared · +${rank}% direct damage · +${rank} starting Surge</p>
        <p>Every 3 clears adds one mastery rank, up to 10. Daily battles ignore mastery bonuses.</p>
        <div class="selectfleet">${finishes.map((s, i) => `<button data-color="${i}" aria-pressed="${(p.finishes?.[idx] ?? 0) === i}">${s}</button>`).join('')}</div>
        <p>Standard uses your city paint.</p><h3>PASSIVE</h3><p>${passive}</p><h3>${ship.ability}</h3><p>${ship.description}</p><h3>${name}</h3><p>${desc} Activate at 100% Surge with the center control, Space or gamepad A.</p>`;
    const book = `<p>Clear two stages and meet a recipe’s requirements. Choose one evolution per clear, up to two per run. Tracking adds a matching upgrade when available outside Daily.</p>
        ${p.run ? flightStatus(p.run) : ''}
        ${recipes
          .map(([title, , , effect], i) => {
            const known = p.discoveries?.includes(i),
              tracking = p.tracked === i;
            return `<article class="${tracking ? 'pinned' : ''}"><button data-track="${i}" aria-pressed="${tracking}">${tracking ? 'Untrack' : 'Track'}</button>
            <small>${known ? 'DISCOVERED' : 'RECIPE'} / ${String(i + 1).padStart(2, '0')}</small><h3>${title}</h3>
            <b>${ingredients(i)}</b><p>${effect}</p></article>`;
          })
          .join('')}`;
    shell(`<section class="academy"><header><button data-exit>‹ Home</button><b>EVOLUTION</b><span>${count} / 16</span></header>
        <nav><button data-panel="0" aria-pressed="${!section}">Recipes</button><button data-panel="1" aria-pressed="${!!section}">Fleet mastery</button></nav>
        ${section ? fleetTab : book}</section>`);
    document.querySelector<HTMLElement>('.screen')!.scrollTop = scroll;
    document.querySelectorAll<HTMLButtonElement>('.academy button').forEach(
      (b) =>
        (b.onclick = () => {
          const d = b.dataset;
          if (d.exit !== undefined) return home();
          if (d.panel !== undefined) {
            section = Number(d.panel);
            return render();
          }
          if (d.hull !== undefined) {
            idx = Number(d.hull);
            return render();
          }
          if (d.track !== undefined) {
            const v = Number(d.track);
            if (p.tracked === v) delete p.tracked;
            else p.tracked = v;
          }
          if (d.color !== undefined) (p.finishes ??= ships.map(() => 0))[idx] = Number(d.color);
          render(document.querySelector<HTMLElement>('.screen')!.scrollTop);
          persist();
        }),
    );
  }
  render();
}
