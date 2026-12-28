import type { BattleScene, Ball, Enemy } from './game';
import { maxShield } from './combat';
import { audio } from './audio';
import { hulls } from './evolution';

// One controller per battle. All clocks use simulation seconds and every
// secondary hit bypasses the direct-impact handler, even during multiball.
export class Flight {
  until = 0;
  nextPulse = 0;
  shots = 0;
  returns = 0;
  precise = 0;
  marked?: Enemy;
  field?: { x: number; y: number; until: number; sun: boolean };
  beam?: { x: number; y: number; cross: boolean; until: number };
  ready = Array(16).fill(0);
  constructor(readonly s: BattleScene) {}
  get ship() {
    return this.s.host.run.ship;
  }
  get active() {
    return this.s.clock < this.until;
  }
  has(i: number) {
    return !!this.s.host.run.evolved?.includes(i);
  }
  trigger(i: number, seconds = 0.25) {
    if (!this.has(i) || this.ready[i] > this.s.clock) return false;
    this.ready[i] = this.s.clock + seconds;
    return true;
  }
  heal(amount: number) {
    const s = this.s;
    if (s.shield > 0) s.shield = Math.min(maxShield(s.host.run), s.shield + amount);
  }
  target() {
    const s = this.s;
    return this.marked?.alive
      ? this.marked
      : s.enemies.find((e) => e.alive && !e.solid && !(e.role === 'core' && s.bossPhase === 1));
  }
  ultimate() {
    const s = this.s;
    this.until =
      s.clock + { guardian: 9, striker: 3, magnetar: 6, phantom: 8, titan: 7, engineer: 7 }[this.ship];
    this.nextPulse = s.clock;
    this.shots = 0;
    if (this.ship === 'guardian') s.wallUntil = Math.max(s.wallUntil, this.until);
    if (this.ship === 'magnetar') {
      s.horizon = this.until;
      this.well(210, 205, false, 6);
      for (const e of s.enemies)
        if (e.alive && !e.solid) {
          e.frozen = Math.max(this.until, e.frozen);
          e.telegraph = 0;
        }
      for (const b of s.bullets) b.view.destroy();
      s.bullets = [];
    }
    s.host.toast(hulls[this.ship][0].toUpperCase());
    audio.cue('mythic');
  }
  mirrorCenters() {
    const s = this.s,
      offset = s.paddle.width * 0.87;
    return [s.paddle.x - offset, s.paddle.x + offset];
  }
  well(x: number, y: number, sun: boolean, life = 1.4) {
    this.field = { x, y, until: this.s.clock + life, sun };
    this.s.horizon = Math.max(this.s.horizon, this.field.until);
    this.s.ring(x, y, sun ? 0xffae45 : 0xc39aff, 90);
  }
  pulse(dt: number) {
    const s = this.s,
      f = this.field;
    if (f && s.clock < f.until) {
      for (const e of s.enemies) {
        if (!e.alive || e.solid || Math.hypot(e.x - f.x, e.y - f.y) > 130) continue;
        if (!e.role) e.x = Math.max(e.baseX - 12, Math.min(e.baseX + 12, e.x + (f.x - e.x) * dt * 0.8));
        if (f.sun) {
          e.burn = Math.max(e.burn, s.clock + 0.4);
          e.burnPower = Math.max(e.burnPower, 0.55);
        }
      }
    }
    if (!this.active || s.clock < this.nextPulse) return;
    if (this.ship === 'striker' && this.shots < 6) {
      const t = this.target();
      if (!t) return;
      this.shots++;
      this.nextPulse = s.clock + 0.45;
      s.arc(t.x, 98, t.x, t.y);
      s.explode(t.x, t.y, 65, 1.8, -1);
    } else if (this.ship === 'engineer') {
      this.nextPulse = s.clock + 0.5;
      this.heal(1);
      this.firePair();
    }
  }
  firePair() {
    const s = this.s;
    if (s.bolts.length <= 22)
      for (const d of [-1, 1]) s.bolts.push({ x: s.paddle.x + d * s.paddle.width * 0.4, y: 658 });
  }
  onReturn(b: Ball, perfect: boolean) {
    const s = this.s;
    this.returns++;
    if (perfect && this.ship === 'guardian') this.heal(1);
    if (perfect && this.ship === 'phantom') s.comboUntil += 1.5;
    if (s.u('gravity')) s.horizon = Math.max(s.horizon, s.clock + 1);
    if (s.u('laser') && this.returns % 4 === 0) this.firePair();
    if (s.u('drone') && this.returns % 5 === 0 && s.bolts.length < 24)
      s.bolts.push({ x: s.paddle.x, y: 641 });
    if (this.has(14) && this.returns % 3 === 0) b.seismic = true;
  }
  discharge() {
    const s = this.s,
      t = this.target();
    if (!t || !this.trigger(4, 0.6)) return;
    s.arc(s.paddle.x, 670, t.x, t.y);
    s.applyDamage(t, 2, false);
  }
  collect() {
    const t = this.target(),
      s = this.s;
    if (!t || !this.trigger(13, 0.6)) return;
    s.arc(s.paddle.x, 637, t.x, t.y);
    s.applyDamage(t, 1.5, false);
  }
  onHit(e: Enemy, b: Ball, critical: boolean) {
    const s = this.s,
      n = s.impacts;
    this.marked = e;
    if (b.precision) this.precise++;
    let bonus = 0;
    const burst = (r: number, d: number) => {
      s.explode(e.x, e.y, r, d, e.id);
      bonus += d * 0.6;
    };
    const nearby = () =>
      s.enemies
        .filter((t) => t.alive && !t.solid && t !== e && Math.hypot(e.x - t.x, e.y - t.y) < 110)
        .slice(0, 6);
    if (n % 3 === 0 && this.trigger(0)) {
      bonus += 0.8;
      for (const t of [e, ...nearby().slice(0, 3)]) {
        t.burn = s.clock + 3;
        t.burnPower = Math.max(0.65, t.burnPower);
        if (t !== e) {
          s.arc(e.x, e.y, t.x, t.y);
          s.applyDamage(t, 0.8, false);
        }
      }
    }
    if (e.frozen > s.clock && this.trigger(1)) {
      s.burst(e.x, e.y, 0x93ffff, 14);
      burst(90, 1.7);
    }
    if (s.balls.length > 1 && this.trigger(2, 0.7)) {
      this.well(e.x, e.y, false);
      bonus += 0.8;
    }
    const rail = b.precision && this.precise % 2 === 0 && this.trigger(3, 0.55);
    const prism = n % 3 === 0 && this.trigger(12, 0.55);
    if (rail || prism) {
      this.beam = { x: e.x, y: e.y, cross: prism, until: s.clock + 0.19 };
      bonus += rail ? 2 : 1;
      if (rail) b.pierce = Math.max(1, b.pierce);
      for (const t of s.enemies) {
        if (!t.alive || t.solid || !(Math.abs(t.x - e.x) < 20 || (prism && Math.abs(t.y - e.y) < 12)))
          continue;
        if (prism) t.frozen = Math.max(t.frozen, s.clock + 1);
        if (t !== e) s.applyDamage(t, rail ? 1.6 : 0.8, false);
      }
      audio.cue('bolt');
    }
    if (b !== s.balls[0] && this.trigger(5)) {
      e.burn = s.clock + 3;
      e.burnPower = 0.65;
      burst(66, 1.4);
    }
    if (n % 4 === 0 && this.trigger(6, 0.6)) {
      for (const t of [e, ...nearby()]) {
        t.frozen = s.clock + (t.role ? 0.8 : 2);
        t.armor = Math.max(0, t.armor - 1);
      }
      s.ring(e.x, e.y, 0x8cdcff, 110);
      bonus += 1;
    }
    if (n % 5 === 0 && this.trigger(7)) {
      s.arc(s.paddle.x, 638, e.x, e.y);
      burst(80, 2);
    }
    if (b.charged && this.trigger(8, 0.75)) burst(105, 2.4);
    if (critical && this.trigger(9, 0.4)) {
      this.well(e.x, e.y, false);
      burst(80, 1.8);
    }
    if (this.has(10)) e.liveWire = s.clock + 2;
    if (n % 4 === 0 && this.trigger(11, 0.75)) {
      this.well(e.x, e.y, true, 2);
      bonus += 1;
    }
    if (b.seismic && this.trigger(14)) {
      b.seismic = false;
      burst(95, 2);
    }
    if (b.charged && this.trigger(15, 0.8)) {
      this.heal(2);
      burst(63, 1);
    }
    return bonus;
  }
  draw() {
    const s = this.s,
      fx = s.fx,
      glow = s.glow,
      field = this.field,
      beam = this.beam;
    if (field && field.until > s.clock) {
      const c = field.sun ? 0xffad53 : 0xb77fff;
      glow.fillStyle(c, 0.12);
      glow.fillCircle(field.x, field.y, 64);
      glow.lineStyle(2, c, 0.7);
      glow.strokeCircle(field.x, field.y, 24);
      glow.strokeCircle(field.x, field.y, 52 + (s.opts.reducedMotion ? 0 : Math.sin(s.clock * 8) * 7));
    }
    if (beam && beam.until > s.clock) {
      glow.lineStyle(5, 0x81faff, 0.8);
      glow.lineBetween(beam.x, 98, beam.x, 650);
      if (beam.cross) glow.lineBetween(10, beam.y, 410, beam.y);
    }
    if (this.active && this.ship === 'phantom') {
      for (const x of this.mirrorCenters()) {
        const w = s.paddle.width * 0.68;
        fx.fillStyle(0xb45cff, 0.6);
        fx.fillRect(x - w / 2, 667, w, 14);
        glow.lineStyle(3, 0xf4ceff, 0.95);
        glow.lineBetween(x - w / 2, 667, x + w / 2, 667);
      }
    }
    if (s.u('drone') || (this.active && this.ship === 'engineer')) {
      for (const d of [-1, 1]) {
        const x = s.paddle.x + d * s.paddle.width * 0.4;
        fx.fillStyle(0x365c72);
        fx.fillTriangle(x - 7, 646, x, 634, x + 7, 646);
        glow.fillStyle(0x70ffba);
        glow.fillCircle(x, 641, 3);
      }
    }
  }
}
