import {it,expect} from 'vitest';
import {foundation,build,awardStage,settle} from './city';
import {fresh,newRun,importSave,validate} from './save';

it('preserves old milestones, run and unlocks on 0.3 import',()=>{
    const old={...fresh(),city:undefined,rescues:17,unlocks:['guardian','striker'],run:newRun('quick','striker',42)};
    const p=importSave(JSON.stringify(old));
    expect(p.city.levels).toEqual([1,1,0,0,0,0,0,0,1,0]);
    expect(p.run).toEqual(old.run);
    expect(p.unlocks).toEqual(old.unlocks);
});
it('caps ten buildings and checks funds before spending',()=>{
    const c=foundation();
    expect(build(c,0)).toBe(true);
    expect(build(c,0)).toBe(false);
    c.funds=1990;
    for(let i=0;i<10;i++) for(let j=0;j<6;j++)build(c,i);
    expect(c.levels).toEqual(Array(10).fill(5));
    expect(c.funds).toBe(60); // Transit discounts its later upgrades and Garden.
    expect(validate({...fresh(),city:{...c,funds:-1}})).toBe(false);
});
it('pays once per stage, isolates daily and credits rescue funds',()=>{
    const p=fresh();
    build(p.city,0);
    p.run=newRun('daily','guardian');
    expect(awardStage(p)).toBe(true);
    expect(awardStage(p)).toBe(false);
    expect(p.run.scrap).toBe(0);
    p.run=newRun('campaign','guardian');
    awardStage(p);
    expect(p.run.scrap).toBe(2);
    settle(p,3);
    expect(p.city.funds).toBe(16);
});

import {equipped,fit,fleet,forge,trade,prepare,price} from './city';
it('discounts future construction only',()=>{
    const c=foundation();
    c.levels[1]=4;
    expect(price(c,1)).toBe(80);
    c.levels[8]=5;
    expect(price(c,1)).toBe(64);
    expect(build(c,1)).toBe(false);
    expect(c.funds).toBe(10);
});
it('crafts, fits, enhances and clears recycled parts from all mounts',()=>{
    const p=fresh(), c=p.city;
    c.funds=100;
    expect(forge(c,0)).toBe(false);
    c.levels[3]=3;
    expect(forge(c,0)).toBe(true);
    expect(fit(p,0,0)).toBe(false);
    c.levels[6]=2;
    expect(fleet(p)).toEqual(['guardian','striker']);
    expect(fit(p,0,0)).toBe(true);
    expect(fit(p,1,0)).toBe(true);
    expect(fit(p,2,0)).toBe(false);
    forge(c,0); forge(c,0);
    expect(forge(c,0)).toBe(false);
    expect(equipped(p,'striker',0)).toBe(3);
    expect(c.funds).toBe(52);
    expect(forge(c,0,true)).toBe(true);
    expect(forge(c,0,true)).toBe(false);
    expect(c.fit).toEqual([-1,-1,-1]);
    expect(c.funds).toBe(61);
});
it('reserves a single shipment and leaves daily untouched',()=>{
    const p=fresh();
    p.city.levels.fill(5);
    expect(trade(p.city)).toBe(true);
    expect(trade(p.city)).toBe(false);
    p.run=newRun('daily','guardian');
    prepare(p);
    expect(p.run.scrap).toBe(0);
    expect(p.run.upgrades).toEqual({});
    p.run=newRun('campaign','guardian');
    prepare(p);
    expect(p.run.scrap).toBe(40);
    expect(p.run.consumable).toBe(true);
    expect(p.run.upgrades.charge).toBe(1);
    expect(p.city.supply).toBe(0);
});
it('records sorties separately and credits the boss once',()=>{
    const p=fresh();
    p.run={...newRun('quick','guardian'),stage:5,operation:true};
    expect(validate(p)).toBe(true);
    awardStage(p);awardStage(p);
    expect(p.city.victories).toBe(1);
    expect(p.city.funds).toBe(25);
    expect(p.campaignBest).toBe(0);
    p.run.mode='campaign';
    expect(validate(p)).toBe(false);
});
it('rejects malformed city data',()=>{
    for(const bad of [{parts:[1,0,99]},{fit:[-1,3,0]},{paint:6},{supply:500}]){
        expect(validate({...fresh(),city:{...foundation(),...bad}})).toBe(false);
    }
});
