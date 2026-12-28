import { sweep } from './physics';

// Aim follows the ship, so a stationary thumb can keep a chosen angle.
export function launchVector(x: number) {
    const angle = Math.max(-1, Math.min(1, (x - 210) / 155)) * .87 + .105;
    return { x: Math.sin(angle), y: -Math.cos(angle) };
}

export function bankX(x: number, left: number, right: number) {
    const span = right - left;
    return right - Math.abs(((x - left) % (2 * span) + 2 * span) % (2 * span) - span);
}

// Sweep in the moving ship's frame. Its motion is linear within each fixed step.
export function paddleContact(ball: {x:number;y:number;vx:number;vy:number;r:number},
    endX: number, width: number, velocity: number, y: number, remaining: number) {
    const start = endX - velocity * remaining;
    const half = width / 2 + ball.r;
    const h = sweep(ball.x - start, ball.y, ball.vx - velocity, ball.vy, remaining,
        -half, y - 7 - ball.r, half, y + 7 + ball.r);
    return h && { ...h, contactX: start + velocity * h.time };
}

export class ReturnTiming {
    private at = -Infinity;
    private origin = 0;
    private sign = 0;
    record(time: number, from: number, velocity: number) {
        if (Math.abs(velocity) < 95) return;
        this.at = time;
        this.origin = from;
        this.sign = Math.sign(velocity);
    }
    consume(time: number, coreX: number, shipX: number, width: number) {
        const perfect = time - this.at <= .135 && (coreX - this.origin) * this.sign >= -2
            && Math.abs(coreX - shipX) <= width * .38;
        this.at = -Infinity;
        return perfect;
    }
}
