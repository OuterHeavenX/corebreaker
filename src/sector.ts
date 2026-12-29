import type { BattleScene, Enemy, Ball } from './game';
import { slot } from './frontiers';

export const instructions = [
  'Catch cyan pods and keep the core in play.',
  'Conveyors shift armor. Avoid the amber heat strips.',
  'Ice shots slow steering. Brittle armor breaks in one hit.',
  'Watch the rotating ranks and gravity wells.',
  'Fuel blasts cool the eruption meter.',
  'Brood tenders grow two drones. Acid rounds hit harder.',
  'Watch violet echoes. Raiders blink between them.',
  'Break the first line. Reinforcements approach.',
];
export class Sector {
  public wave = 0;
  public frost = 0;
  public heat = 0;
  public spawned = 0;
  public growth = 8;
  public blink = 5;
  public folded = false;
  constructor(
    readonly scene: BattleScene,
    readonly id: number,
  ) {}
  get arena() {
    return this.id >= 0 && !this.scene.stage.boss;
  }
  assemble(rows: string[]) {
    const s = this.scene;
    for (const [y, row] of rows.entries())
      for (const [x, ch] of Array.from(row).entries()) {
        if (ch === '.') continue;
        const unit = s.spawnUnit(ch, 210 + (x - (row.length - 1) / 2) * 54, 125 + y * 36);
        unit.row = y;
        if (slot(s.host.run.stage) === 6) {
          unit.hp = unit.max = Math.ceil(unit.max * 1.25);
          unit.armor++;
        }
        if (this.id === 2 && unit.type === 'armored') unit.armor = 1;
        if (this.id === 4 && unit.type === 'armored') unit.armor = 4;
      }
  }
  nextWave() {
    if (!this.arena || this.id !== 7 || this.wave) return false;
    this.wave++;
    this.scene.banner('SECOND WAVE', 'BREAK THE REAR GUARD', 0xffc76c, 700);
    this.assemble(slot(this.scene.host.run.stage) % 2 ? ['.g..g.', 'i.cc.i'] : ['.h.h.', 'a.f.a']);
    return true;
  }
  move(e: Enemy) {
    if (!this.arena || e.solid || e.role) return;
    const t = this.scene.clock;
    if (this.id === 1) e.x = e.baseX + Math.sin(t * 0.9) * (e.row % 2 ? -26 : 26);
    if (this.id === 3) {
      const a = t * 0.85 + e.row * 0.6;
      e.x = e.baseX + Math.cos(a) * 22;
      e.y = 125 + e.row * 36 + Math.sin(a) * 9;
    }
    if (this.id === 6 && e.type === 'interceptor') e.x = this.folded ? 420 - e.baseX : e.baseX;
  }
  step(dt: number) {
    const s = this.scene;
    if (!this.arena) return;
    if (this.id === 1) for (const e of s.enemies) if (e.solid) e.x = e.baseX + 32 * Math.sin(s.clock * 1.15);
    if (this.id === 4) {
      this.heat += dt;
      if (this.heat >= 12) {
        this.heat = 0;
        s.lanesOn = true;
        s.nextLane = Math.min(s.nextLane, s.clock);
      }
    }
    if (this.id === 5 && s.clock >= this.growth && this.spawned < 2) {
      const nest = s.enemies.find((e) => e.alive && e.type === 'repair');
      if (nest) {
        s.spawnEnemy('interceptor', this.spawned ? 312 : 108, 305, 2);
        s.ring(nest.x, nest.y, 0x90f27b, 35);
        this.spawned++;
      }
      this.growth = s.clock + 9;
    }
    if (this.id === 6 && s.clock >= this.blink) {
      this.folded = !this.folded;
      this.blink = s.clock + 5;
    }
  }
  impact(e: Enemy) {
    if (!this.arena) return 1;
    if (this.id === 4 && e.type === 'fuel') this.heat = Math.max(0, this.heat - 4);
    return this.id === 2 && e.armor > 0 ? 1.55 : 1;
  }
  draw() {
    if (!this.arena) return;
    const s = this.scene;
    if (this.id === 4) {
      s.fx.fillStyle(0xff782d, 0.7).fillRect(12, 86, (396 * this.heat) / 12, 3);
    }
    if (this.frost > s.clock)
      s.glow.lineStyle(3, 0xa4efff, 0.9).lineBetween(s.paddle.x - 32, 687, s.paddle.x + 32, 687);
    if (this.id === 6 && this.blink - s.clock < 1)
      for (const e of s.enemies) {
        if (e.alive && e.type === 'interceptor')
          s.glow.lineStyle(2, 0xe4adff, 0.85).strokeRect(420 - e.x - 24, e.y - 12, 48, 24);
      }
    if ((s.well || s.portals.length) && !s.held && s.balls.length) this.preview(s.balls[0]);
  }
  preview(b: Ball) {
    const s = this.scene;
    let { x, y, vx, vy } = b;
    for (let n = 0; n < 12; n++) {
      if (s.well) {
        const dx = s.well.x - x,
          dy = s.well.y - y,
          d = Math.hypot(dx, dy);
        if (d > 20 && d < 230) {
          const pull = 430 * (1 - d / 230) * 0.035;
          vx += (dx / d) * pull;
          vy += (dy / d) * pull;
        }
      }
      x += vx * 0.035;
      y += vy * 0.035;
      if (x < 14 || x > 406 || y < 102 || y > 640) break;
      if (s.portals.length && s.clock >= b.portalAt) {
        const gate = s.portals.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 17);
        if (gate >= 0) {
          const out = s.portals[1 - gate];
          s.glow.lineStyle(2, 0xdebdff, 0.8).lineBetween(out.x, out.y, out.x + vx * 0.18, out.y + vy * 0.18);
          break;
        }
      }
      if (
        s.enemies.some((e) => e.alive && Math.abs(e.x - x) < e.w / 2 + 6 && Math.abs(e.y - y) < e.h / 2 + 6)
      )
        break;
      s.glow.fillStyle(0xb6eaff, 0.6 - n * 0.04).fillCircle(x, y, 1.6);
    }
  }
}
