import {encounter} from './frontiers';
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

export type City = { revision: 1; funds: number; levels: number[];
    parts?: number[]; fit?:number[]; paint?:number; supply?:number; victories?:number };
export function foundation(rescues = 0): City {
    const levels = districts.map(():number => 0);
    // Credit the five pre-Ascension milestones, including old exported saves.
    [0,8,1,5,9].forEach((site,i) => { if(rescues >= 5*(i+1)) levels[site]=1; });
    return {revision:1, funds:10, levels};
}
export function validCity(c: City) {
    const triple=(a:number[]|undefined,min:number,max:number)=>a===undefined ||
        (Array.isArray(a)&&a.length===3&&a.every(n=>Number.isInteger(n)&&n>=min&&n<=max));
    return c && triple(c.parts,0,3) && (triple(c.fit,-1,2)||(Array.isArray(c.fit)&&c.fit.length===6&&c.fit.every(n=>Number.isInteger(n)&&n>=-1&&n<=2))) &&
        [c.paint??0,c.supply??0,c.victories??0].every(n=>Number.isSafeInteger(n)&&n>=0) &&
        (c.paint??0)<=5 && (c.supply??0)<=40 && c.revision === 1 && Number.isSafeInteger(c.funds) && c.funds >= 0 &&
        Array.isArray(c.levels) && c.levels.length === districts.length &&
        c.levels.every(n => Number.isInteger(n) && n>=0 && n<=5);
}
export const prices = [10,20,35,55,80];
export function build(c:City, site:number) {
    const cost=price(c,site);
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
    const boss=encounter(r)>=0;
    p.city.funds += (r.frontier&&p.atlas?.stars[r.stage-1]?1:boss ? 12 : 5) + (r.operation ? 3 : 0);
    if(boss)p.city.victories=(p.city.victories??0)+1;
    if(r.mode!=='daily'){
        r.scrap+=2*p.city.levels[0]+Math.floor(Math.min(p.rescues,25+25*p.city.levels[0])/15);
        if(boss) p.xp+=4*p.city.levels[7];
    }
    return true;
}
export function settle(p:Progress, count:number) {
    p.rescues+=count;
    p.city.funds+=count*2;
    p.xp+=count*p.city.levels[9];
}

export const parts = [
    ['Arc lens', '+4% impact damage'],
    ['Wing brace', '+3% paddle width'],
    ['Flux cell', '+5 starting Surge']
] as const;
export const operations = [
    ['Evacuation',3], ['Carrier duel',5], ['Furnace raid',10],
    ['Cryo breach',15], ['Citadel assault',20]
] as const;
export const paints = ['Standard','Amber','Aurora','Rose','Ivory','Violet'];
export const colors = [0,0xffad46,0x63ffae,0xff6195,0xefffff,0xc285ff];
export const ships = ['guardian','striker','magnetar','phantom','titan','engineer'] as const;
export const fleet = (p:Progress) => ships.filter((_,i)=>p.rank>=1+2*i || p.city.levels[6]>=2*i);
export const price = (c:City,site:number)=> Math.ceil((prices[c.levels[site]]||0)*(1-.04*c.levels[8]));
export const forged = (c:City)=>c.parts || [0,0,0];
export function equipped(p:Progress, ship:string, part:number){
    return p.city.fit?.[ships.indexOf(ship as typeof ships[number])]===part ? forged(p.city)[part] : 0;
}
export function partCost(c:City, part:number, rank=forged(c)[part]){
    return (rank+1)*(11-c.levels[3]);
}
export function forge(c:City,part:number,recycle=false){
    const rank=forged(c)[part];
    if(!parts[part] || !c.levels[3]) return false;
    if(recycle){
        if(!rank)return false;
        c.funds+=rank*3;
        c.fit=c.fit?.map(id=>id===part?-1:id);
    }else{
        const cost=partCost(c,part);
        if(rank>=Math.min(3,c.levels[3]) || c.funds<cost)return false;
        c.funds-=cost;
    }
    (c.parts??=[0,0,0])[part]=recycle?0:rank+1;
    return true;
}
export function fit(p:Progress,slot:number,part:number){
    if(!p.city.levels[6] || !fleet(p).includes(ships[slot]) || (part!==-1&&!forged(p.city)[part]))return false;
    const mounts=p.city.fit??=[-1,-1,-1];
    if(slot>=3)while(mounts.length<6)mounts.push(-1);
    mounts[slot]=part;
    return true;
}
export function trade(c:City){
    if(!c.levels[8] || c.supply || c.funds<5)return false;
    c.funds-=5;
    c.supply=15+5*c.levels[8];
    return true;
}
export function prepare(p:Progress){
    const r=p.run!;
    if(r.mode==='daily')return;
    r.scrap+=p.city.supply??0;
    p.city.supply=0;
    if(p.city.levels[1]>=4)r.consumable=true;
    if(p.city.levels[2]>=5)r.upgrades.charge=1;
}
