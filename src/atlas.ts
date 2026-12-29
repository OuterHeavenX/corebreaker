import {
  atlas,
  chapters,
  destination,
  exits,
  fronts,
  openNode,
  roles,
  routes,
  sector,
  slot,
} from './frontiers';
import type { Progress } from './types';
import './atlas.css';
const xy = [
  [42, 39],
  [114, 26],
  [114, 87],
  [202, 54],
  [278, 105],
  [204, 143],
  [274, 192],
  [153, 202],
  [71, 154],
  [40, 222],
];
const orders = [
  'Reflect the core through the formation. Meet me at the junction.',
  'Break the cells and collect the cyan capsules. Five more survivors are waiting at the exit.',
  'Cut through their stores. We can put that alloy straight into the city.',
  'They have closed the pass. Break the line before their guns pin us down.',
  'Get our freighter through. Its captain will open the depot on the far side.',
  'The medics are still inside. Bring them out before we move on.',
  'Their veterans have thicker armor. Take the guns out first.',
  'One last picket between us and the flagship. Listen for a second signal.',
  'The short route misses a buried cache. Clear it and the salvage is ours.',
  'Break the lower locks first. The reactor is vulnerable once the last one falls.',
];
export function portrait(ark: boolean) {
  return `<svg width="54" height="62" viewBox="0 0 54 62" aria-hidden="true">
 <path fill="#071626" stroke="currentColor" d="M1 1H45L53 9V61H1Z"/>
 ${
   ark
     ? '<path fill="#573378" stroke="#ccacff" d="M7 15L27 5L47 15L40 42L27 55L14 42Z"/><path fill="#130936" d="M8 19L27 24L46 19L37 35L27 41L17 35Z"/><path fill="#c9ffff" d="M12 23L25 28L24 31L15 28ZM42 23L29 28L30 31L39 28Z"/><path stroke="#9affff" d="M27 5V19M27 40V55"/>'
     : '<path fill="#287181" d="M2 61L6 51L21 43H35L50 54L53 61Z"/><path fill="#c68261" d="M16 17L38 13L41 32L32 45L25 44L16 35Z"/><path fill="#f5b58c" d="M29 19L37 16L40 32L32 43L29 42L25 34L30 33Z"/><path fill="#202f4c" d="M11 36L8 15L19 6L37 7L46 19L35 16L17 26L19 40Z"/><path stroke="#251d29" stroke-width="2" d="M21 27H27M33 26H39M29 38H34"/><path fill="#76faff" d="M10 25H16V37H10Z"/><path stroke="#76faff" d="M13 35L19 42H28"/>'
 }
 </svg>`;
}
export function chart(
  p: Progress,
  shell: (html: string) => void,
  launch: (n: number) => void,
  back: () => void,
  route = false,
  focus?: number,
) {
  const a = atlas(p),
    current = p.run?.stage,
    choices = route ? exits(current!) : [];
  let n = focus ?? (route ? choices[choices.length - 1] : destination(p));
  let radio = true;
  function draw() {
    const c = sector(n),
      i = slot(n),
      base = 10 * c,
      [chapter, tint, intro] = chapters[c],
      prev = c > 0 ? chapters[c - 1] : null;
    const allowed = (v: number) => (route ? choices.includes(v) : openNode(p, v));
    const lines = routes
      .flatMap((to, j) =>
        to
          .filter((k) => k < 10)
          .map(
            (k) =>
              `<line x1="${xy[j][0]}" y1="${xy[j][1]}" x2="${xy[k][0]}" y2="${xy[k][1]}" stroke="${allowed(base + k + 1) ? 'currentColor' : '#284356'}"/>`,
          ),
      )
      .join('');
    const nodes = xy
      .map(([x, y], j) => {
        const v = base + j + 1,
          stars = a.stars[v - 1];
        return `<button class="navpoint ${j === 9 ? 'flagship' : ''}" data-node="${v}" aria-label="${fronts[v - 1].name}, ${roles[j]}, ${stars} stars" aria-pressed="${v === n}" style="left:${(100 * x) / 320}%;top:${(100 * y) / 252}%" ${allowed(v) ? '' : 'disabled'}><strong>${j === 8 && !stars ? '?' : v}</strong><small>${v === current && route ? 'HERE' : stars ? '★'.repeat(stars) : allowed(v) ? ['RUN', 'SOS', 'ORE', 'CUT', 'SHOP', 'SOS', 'ELITE', 'GATE', 'ECHO', 'BOSS'][j] : 'LOCK'}</small></button>`;
      })
      .join('');
    const text = i === 0 ? intro : orders[i];
    const past = route && i === 0 && prev;
    const ark = !!past && c === 4;
    const selected = fronts[n - 1];
    const speak = past ? prev[3] : text;
    shell(`<section class="starMap ${p.settings.reducedMotion ? 'still' : ''}" style="--beam:#${tint.toString(16)}">
 <div class="charthead"><button data-back>${route ? 'Save & exit' : '‹ Back'}</button><span>CH ${c + 1} / 8 · ${a.stars.slice(base, base + 10).filter(Boolean).length}/10 CLEAR</span></div>
 <div class="charthead"><button data-turn="-1" aria-label="Previous chapter" ${route || !c ? 'disabled' : ''}>‹</button><h2>${chapter}</h2><button data-turn="1" aria-label="Next chapter" ${route || c === 7 ? 'disabled' : ''}>›</button></div>
 <div class="starmesh"><svg viewBox="0 0 320 252"><circle cx="145" cy="115" r="101" stroke="#386988" fill="none" opacity=".4"/><g stroke-dasharray="4 5" stroke-width="2">${lines}</g></svg>${nodes}</div>
 <div class="chartinfo"><small>${roles[i].toUpperCase()} · REC. GEAR LV ${1 + c * 5} · ${'★'.repeat(a.stars[n - 1]) + '☆'.repeat(3 - a.stars[n - 1])}</small>
 <h3>${selected.name}</h3>
 <button class="primary" data-go ${allowed(n) ? '' : 'disabled'}>${allowed(n) ? (route ? 'Deploy' : 'Choose ship') : 'Chapter locked'} · ${n}</button>
 <div class="orders">★ Clear · ★ 60+ shield · ★ Combo ×8</div>
 ${radio ? `<aside>${portrait(ark)}<div><b>${ark ? 'ARK / INBOUND' : 'MIRA / HAVEN'}</b><p>${speak}</p>${past ? '<p>' + intro + '</p>' : ''}</div><button data-skip>Skip</button></aside>` : ''}
 ${a.stars[n - 1] ? '<p>Replay for gear and better stars. Reduced XP and alloy.</p>' : ''}
 </div></section>`);
    const root = document.querySelector<HTMLElement>('.starMap')!;
    root.querySelectorAll<HTMLButtonElement>('[data-node]').forEach(
      (b) =>
        (b.onclick = () => {
          n = Number(b.dataset.node);
          radio = true;
          draw();
        }),
    );
    root.querySelectorAll<HTMLButtonElement>('[data-turn]').forEach(
      (b) =>
        (b.onclick = () => {
          n = base + 10 * Number(b.dataset.turn) + 1;
          radio = true;
          draw();
        }),
    );
    root.querySelector<HTMLButtonElement>('[data-back]')!.onclick = back;
    root.querySelector<HTMLButtonElement>('[data-go]')!.onclick = () => {
      if (allowed(n)) launch(n);
    };
    const skip = root.querySelector<HTMLButtonElement>('[data-skip]');
    if (skip)
      skip.onclick = () => {
        radio = false;
        draw();
      };
  }
  draw();
}
