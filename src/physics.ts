/** Swept point vs expanded AABB. No per-axis arrays in the collision loop. */
export function sweep(x: number, y: number, vx: number, vy: number, dt: number,
    l: number, t: number, r: number, b: number) {
    const stillX = Math.abs(vx) < 1e-8, stillY = Math.abs(vy) < 1e-8;
    if ((stillX && (x < l || x > r)) || (stillY && (y < t || y > b))) return null;
    const tx = stillX ? -Infinity : ((vx > 0 ? l : r) - x) / vx;
    const ty = stillY ? -Infinity : ((vy > 0 ? t : b) - y) / vy;
    const enter = Math.max(tx, ty);
    if (enter < -.00001 || enter > dt) return null;
    const endX = stillX ? Infinity : ((vx > 0 ? r : l) - x) / vx;
    const endY = stillY ? Infinity : ((vy > 0 ? b : t) - y) / vy;
    if (Math.min(endX, endY) < Math.max(0, enter)) return null;
    return {
        time: Math.max(0, enter),
        nx: tx === enter ? -Math.sign(vx) : 0,
        ny: ty === enter ? -Math.sign(vy) : 0
    };
}
