import type { Progress } from './types';

export const districts = [
    ['Residential District', 'Homes', '+25 housing capacity and +2 stage scrap'],
    ['Field Hospital', 'Medic', '+2 shield between stages'],
    ['Research Laboratory', 'Lab', '+2% direct hits with an element'],
    ['Weapons Factory', 'Forge', '+1 scrap per salvage pickup'],
    ['Power Plant', 'Power', '−3% ability cooldown'],
    ['Defense Tower', 'Guard', '−1 damage from projectile hits'],
    ['Hangar', 'Fleet', '+2% ship speed'],
    ['Orbital Command', 'Orbit', '+4 service XP for boss clears'],
    ['Transit Station', 'Rail', '+6 pickup attraction range'],
    ['Memorial Garden', 'Garden', '+1 service XP per rescued civilian']
] as const;

export type City = { revision: 1; funds: number; levels: number[] };
export function foundation(rescues = 0): City {
    const levels = districts.map(():number => 0);
    // Credit the five pre-Ascension milestones, including old exported saves.
    [0,8,1,5,9].forEach((site,i) => { if(rescues >= 5*(i+1)) levels[site]=1; });
    return {revision:1, funds:10, levels};
}
export function validCity(c: City) {
    return c && c.revision === 1 && Number.isSafeInteger(c.funds) && c.funds >= 0 &&
        Array.isArray(c.levels) && c.levels.length === districts.length &&
        c.levels.every(n => Number.isInteger(n) && n>=0 && n<=5);
}
export const prices = [10,20,35,55,80];
export function build(c:City, site:number) {
    const cost=prices[c.levels[site]];
    if(!cost || c.funds<cost) return false;
    c.funds-=cost;
    c.levels[site]++;
    return true;
}
export function awardStage(p:Progress) {
    const r=p.run!;
    const key=r.mode+':'+r.stage;
    if(r.claimed.includes(key)) return false;
    r.claimed.push(key);
    const boss=r.stage%5===0;
    p.city.funds += boss ? 12 : 5;
    if(r.mode!=='daily'){
        r.scrap+=2*p.city.levels[0];
        if(boss) p.xp+=4*p.city.levels[7];
    }
    return true;
}
export function settle(p:Progress, count:number) {
    p.rescues+=count;
    p.city.funds+=count*2;
    p.xp+=count*p.city.levels[9];
}
