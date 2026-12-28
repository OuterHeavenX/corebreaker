import type { BattleScene, Enemy } from './game';
import { audio } from './audio';
import { titans } from './titans';
export class TitanBattle {
  parts: Enemy[] = [];
  entered = false;
  get offset() {
    return this.entered || this.s.opts.reducedMotion
      ? 0
      : -210 * Math.max(0, 1 - this.s.viewClock / 0.85) ** 3;
  }
  death = -1;
  blasts = 0;
  volley = 0;
  constructor(
    readonly s: BattleScene,
    readonly id: number,
  ) {}
  get color() {
    return titans[this.id][3];
  }
  get core() {
    return this.parts[this.parts.length - 1];
  }
  get phase() {
    return this.s.bossPhase;
  }
  get pitch() {
    return 0.67 + this.id * 0.075;
  }
  position(e: Enemy) {
    const s = this.s,
      i = this.id,
      t = s.clock,
      k = this.parts.indexOf(e),
      d = Math.sign(e.baseX - 210);
    const x = e.baseX,
      y = e.role === 'gun' ? 154 : e.role === 'core' ? 139 : 195;
    e.x = x;
    e.y = y + (i >= 4 ? 23 : 0);
    switch (i) {
      case 0:
        e.x += Math.sin(t * 0.55) * 12;
        if (e.role === 'gun') e.y += 12 * (this.phase - 1);
        break;
      case 1:
        e.y += e.role === 'plate' ? 9 * Math.cos(t * 2) * d : 0;
        break;
      case 2: {
        // Wave phase follows distance along the spine, including both end turrets.
        const a = t * 1.4 - (x - 75) / 65;
        e.x += 26 * Math.sin(t * 0.85) + 9 * Math.cos(a);
        e.y = e.role === 'core' ? 153 + 9 * Math.sin(a) : 219 + 28 * Math.sin(a);
        break;
      }
      case 3:
        e.x += d * (this.phase - 1) * 10;
        e.y += e.role === 'gun' ? 36 * (this.phase - 1) : 0;
        break;
      case 4:
        e.x += 22 * Math.cos(t);
        e.y += Math.sin(t * 1.8 + d) * 18;
        break;
      case 5:
        e.y += 13 * Math.cos(t * 2 + k);
        e.x += d * 10 * Math.sin(t * 2);
        break;
      case 6:
      case 10:
        e.x += 14 * Math.cos(t * 1.6 + k);
        e.y += 14 * Math.sin(t * 1.6 + k);
        break;
      case 7:
        e.x += 18 * Math.sin(t * this.phase * 0.6);
        e.y += e.role === 'gun' ? 24 * (this.phase - 1) : 0;
        break;
      case 8:
        e.x += 30 * Math.sin(t * 2);
        break;
      case 9:
        e.y += 14 * Math.sin(t * 2 + x * 0.02);
        break;
    }
  }
  step(dt: number) {
    const s = this.s,
      i = this.id;
    if (s.bossDefeated) return;
    if (i === 6 || i === 10)
      for (const b of s.balls) {
        if (b.y > 410 || s.held) continue;
        b.vx = Math.max(-420, Math.min(420, b.vx + Math.sign(this.core.x - b.x) * dt * 105));
      }
    if (s.clock > s.nextEscort && [0, 3, 5, 7, 10].includes(i)) {
      s.enemies = s.enemies.filter((e) => {
        if (e.alive || e.role) return true;
        e.view.destroy();
        return false;
      });
      const count = i === 5 ? 3 : i === 0 && this.phase > 1 ? 2 : 1;
      for (let n = 0; n < count && s.enemies.filter((e) => e.alive && !e.role).length < 3; n++) {
        const x = 100 + 110 * ((n + this.volley) % 3);
        if (s.enemies.some((e) => e.alive && !e.role && e.baseX === x)) continue;
        s.spawnEnemy(i === 5 ? 'scout' : i === 3 ? 'shield' : 'interceptor', x, 275, 2, undefined, false);
      }
      s.nextEscort = s.clock + (i === 5 ? 6 : 10);
    }
  }
  damage(e: Enemy) {
    if (e.role === 'plate' && this.id === 1)
      return Math.cos(this.s.clock * 2) * Math.sign(e.baseX - 210) > 0 ? 1.7 : 0.85;
    if (
      e.role === 'core' &&
      this.id === 0 &&
      this.phase === 2 &&
      this.s.enemies.some((n) => n.alive && !n.role)
    )
      return 0.62;
    return 1;
  }
  hit(e: Enemy) {
    const s = this.s;
    if (e.hp <= 0 && e.role === 'plate' && this.id === 2)
      s.spawnEnemy('interceptor', e.x, 270, 2, undefined, false);
    if (e === this.core && this.phase === 2 && e.hp > 0 && e.hp <= e.max * 0.45) {
      s.bossPhase = audio.phase = 3;
      s.banner('FINAL PHASE', 'REACTOR CRITICAL', this.color, 850);
      s.ring(e.x, e.y, this.color, 140);
      audio.cue('phase', this.pitch);
    }
  }
  spread(e: Enemy, preview = false) {
    if (e.role !== 'core') return this.id === 9 ? 2 : 1;
    if (!preview) this.volley++;
    return (
      [3, 2, 3, 3, 5, 1, 3, (this.volley + Number(preview)) % 2 ? 5 : 2, 2, 4, 4][this.id] +
      (this.phase === 3 ? 1 : 0)
    );
  }
  draw() {
    const s = this.s,
      g = s.hull!,
      i = this.id,
      c = this.color,
      t = s.viewClock;
    g.clear().setPosition(0, this.offset);
    if (this.death >= 0) {
      const age = t - this.death;
      if (this.blasts < 8 && age >= this.blasts * 0.128) {
        const n = this.blasts++,
          a = n * (i + 2) * 0.39,
          r = n === 7 ? 0 : 140 - n * 13,
          x = 210 + r * Math.cos(a),
          y = 175 + r * 0.38 * Math.sin(a);
        s.flashAt(x, y, c, n === 7 ? 175 : 54);
        s.debris(x, y, c, 5);
        s.ring(x, y, c, n === 7 ? 185 : 40);
        if (n % 3 === 0 || n === 7) audio.cue('boom', this.pitch * (1.3 - n * 0.07));
      }
      if (age > 1) return;
      g.setAlpha(1 - age);
    }
    const core = this.core,
      x = core.x,
      y = core.y + 27;
    const line = (a: number, b: number, u: number, v: number, w: number, col: number, alpha = 1) =>
      g.lineStyle(w, col, alpha).lineBetween(a, b, u, v);
    const rotor = (u: number, v: number, r: number, n: number) => {
      g.fillStyle(0x050d19).fillCircle(u, v, r);
      for (const f of [1, 0.77, 0.46])
        g.lineStyle(f === 1 ? 4 : 2, f === 1 ? 0x47607a : c, 0.85).strokeCircle(u, v, r * f);
      for (let j = 0; j < n; j++) {
        const a = (j * 6.283) / n + (s.opts.reducedMotion ? 0 : t) * (i % 2 ? 1 : -1);
        line(
          u + Math.cos(a) * r * 0.5,
          v + Math.sin(a) * r * 0.5,
          u + Math.cos(a) * r * 0.92,
          v + Math.sin(a) * r * 0.92,
          4,
          c,
        );
      }
    };
    if (i === 2) {
      const chain = [this.parts[0], this.parts[2], core, this.parts[3], this.parts[1]];
      for (let j = 1; j < chain.length; j++) {
        const a = chain[j - 1],
          b = chain[j];
        line(a.x, a.y, b.x, b.y, 24, 0x132838);
        for (let m = 1; m < 5; m++) rotor(a.x + ((b.x - a.x) * m) / 5, a.y + ((b.y - a.y) * m) / 5, 10, 3);
      }
    } else {
      const wing = [
        [12, -37, 124, -44, 183, -10, 156, 20, 65, 48, 18, 15],
        [10, -30, 86, -46, 127, 12, 97, 63, 26, 53],
        [],
        [8, -45, 90, -56, 172, -30, 167, 55, 111, 30, 56, 82],
        [4, -23, 151, -47, 181, 67, 130, 14, 40, 61],
        [9, -24, 69, -48, 132, 20, 88, 57, 44, 36, 15, 77],
        [9, -18, 110, -52, 152, 12, 91, 81, 120, 13],
        [3, -17, 58, -54, 83, -18, 176, -49, 123, 40, 39, 75],
        [5, -14, 145, -24, 72, 14, 19, 72],
        [3, -32, 145, -49, 180, 27, 129, 5, 79, 64],
        [0, -22, 75, -47, 174, 47, 64, 12, 17, 84],
      ][i];
      for (const d of [-1, 1]) {
        for (const scale of [1, 0.87, 0.69]) {
          const pts = [];
          for (let j = 0; j < wing.length; j += 2)
            pts.push({
              x: x + d * wing[j] * scale,
              y: y + wing[j + 1] * scale + (i === 3 ? Math.abs(wing[j]) * 0.18 * (this.phase - 1) : 0),
            });
          g.fillStyle(scale === 1 ? 0x101b2b : scale === 0.87 ? 0x33465c : 0x081522).fillPoints(pts, true);
          g.lineStyle(1.5, scale === 1 ? c : 0x7595aa, 0.83).strokePoints(pts, true);
        }
        for (let k = 0; k < 9; k++)
          line(
            x + d * (24 + k * 8),
            y - 6,
            x + d * (21 + k * 8),
            y + 6,
            3,
            c,
            0.4 + 0.3 * Math.sin(t * 3 + k),
          );
        if (i === 1 || i === 5 || i === 7) rotor(x + d * 74, y + 12, i === 1 ? 51 : 35, 6 + i);
        if (i === 0 || i === 4 || i === 9)
          for (let n = 0; n < 3; n++)
            line(
              x + d * (96 + n * 10),
              y,
              x + d * (96 + n * 10),
              y + 25 + 4 * Math.sin(n + t * 4),
              6,
              c,
              0.7,
            );
      }
      rotor(x, y, i === 6 || i === 10 ? 62 : 36, 4 + i);
    }
    for (const p of this.parts) {
      if (!p.alive) continue;
      if (p.role === 'plate' && i === 1 && this.damage(p) > 1)
        g.lineStyle(3, 0x84faff).strokeRect(p.x - 36, p.y - 17, 72, 34);
      if (p.role === 'plate' && i === 3) rotor(p.x, p.y, 29, 5);
      if (p.hp < p.max * 0.6) line(p.x - 12, p.y + 16, p.x + 7, p.y + 21, 3, 0xff733a);
    }
    if (this.death >= 0) return;
    const targets = this.phase === 1 ? this.parts.filter((p) => p.role === 'plate') : [core];
    const ratio = targets.reduce((a, p) => a + Math.max(0, p.hp), 0) / targets.reduce((a, p) => a + p.max, 0);
    for (let n = 0; n < 24; n++)
      s.fx.fillStyle(n < ratio * 24 ? c : 0x27334a).fillRect(91 + n * 10, 104, 8, 4);
  }
}
