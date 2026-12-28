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
    expect(c.funds).toBe(0);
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
