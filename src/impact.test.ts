import { it, expect } from 'vitest';
import { bankX, launchVector, paddleContact, ReturnTiming } from './impact';
import { sweep } from './physics';

it('solves the crossing in the moving paddle frame', () => {
    const b = { x: 100, y: 80, vx: 0, vy: 1000, r: 3 };
    const h = paddleContact(b, 150, 20, 500, 100, .1);
    expect(h?.time).toBeCloseTo(.01);
    expect(h?.contactX).toBeCloseTo(105);
    expect(paddleContact(b, 100, 20, -500, 100, .1)).toBeNull();
});
it('reflects both axes at a simultaneous corner', () => {
    expect(sweep(0,0,3000,3000,.1,30,30,50,50)).toEqual({time:.01,nx:-1,ny:-1});
});
it('rejects stationary, late and outward returns', () => {
    const t = new ReturnTiming();
    for (const [v,time] of [[0,.1],[300,.14],[-300,.1]]) {
        t.record(0,190,v);
        expect(t.consume(time,210,210,94)).toBe(false);
    }
});
it('previews a bank at either rail and preserves launch speed', () => {
    expect(bankX(7,14,406)).toBe(21);
    expect(bankX(410,14,406)).toBe(402);
    for(let x=44;x<=376;x++){
        const d=launchVector(x);
        expect(Math.hypot(d.x,d.y)).toBeCloseTo(1);
        expect(d.y).toBeLessThan(-.5);
    }
});
