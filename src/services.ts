import {paint} from './evolution';
import type {Progress} from './types';
import {fleet,paints,parts,forged,partCost,forge,fit,trade,operations,colors} from './city';
import {SHIPS} from './data';

export function services(p:Progress,site:number,slot:number){
    const c=p.city, level=c.levels[site];
    const button=(id:string,label:string,disabled=false)=>
        `<button data-service="${id}" ${disabled?'disabled':''}>${label}</button>`;
    const notes=[
        'One extra evacuation capsule per formation. Every 15 housed survivors adds 1 stage scrap.',
        'Each rescue repairs '+level+' shield. Level 4 supplies a repair kit for new runs.',
        'Level 2 adds a fourth upgrade choice. Level 3 enhances charged hits with extended burn, freeze, an extra arc or kinetic piercing. Level 5 starts new runs with Capacitor Paddle.',
        'Craft fleet blueprints. Upgrade to rank 3 or recycle for 3 alloy per rank. Fit at the Hangar.',
        'Start with '+3*level+' Surge and earn '+level+' extra per return.',
        'Intercept one incoming shot every '+(32-3*level)+' seconds.',
        'Level 2 unlocks Striker. Level 4 unlocks Magnetar. Pilot unlocks still apply.',
        'Single-stage sorties earn 3 bonus alloy. No campaign advancement.',
        'Construction discount '+4*level+'%. Buy scrap for the next non-daily run.',
        'Missions · '+(p.atlas?.stars.filter(Boolean).length??0)+'/80 · Boss victories since Rebirth · '+(c.victories??0)
    ];
    if(!level)return '<p>Restore this district to activate its services.</p>';
    let html='<p>'+notes[site]+'</p>';
    if(site===3)html+=parts.map(([name,bonus],i)=>{
        const rank=forged(c)[i],cost=partCost(c,i),capped=rank>=Math.min(level,3);
        return `<div class="service-row"><b>${name} · Mk ${rank}</b> · ${bonus} per rank<br>
            ${button('forge'+i,capped?(rank===3?'MAX':'RAISE FORGE'):(rank?'ENHANCE':'CRAFT')+' · '+cost,capped||cost>c.funds)}
            ${rank?button('recycle'+i,'RECYCLE · +'+rank*3):''}</div>`;
    }).join('');
    if(site===6){
        const ship=SHIPS[slot],part=c.fit?.[slot]??-1;
        const color=paint(p,ship.id)||[0x4eeaff,0xff7045,0xb499ff,0xdc6fff,0xf6cc46,0x62ffab][slot];
        html+=fleet(p).map((id,i)=>button('ship'+i,id.toUpperCase(),slot===i)).join('');
        html+=`<svg class="preview" viewBox="0 0 150 44" aria-hidden="true">
        <g transform="translate(75 0) scale(${ship.width/94} 1)" stroke="#b5e2ff">
        <path d="M-31 23l5 18 5-18m42 0 5 18 5-18" fill="#ffcd79"/>
        <path d="M-49 9H49l-6 20-18-8-25 5-25-5-18 8z" fill="#20374c"/>
        <path d="M-46 12H46" stroke="#${color.toString(16).padStart(6,'0')}" stroke-width="5"/>
        <path d="M-14 18L0 6l14 12-14 7z" fill="#9deaff"/></g></svg>
        <p>${ship.ability} · Width ${ship.width} · Speed ${ship.speed} · ${part<0?'Empty mount':parts[part][0]+' Mk '+forged(c)[part]}</p>`;
        html+=parts.map(([name],i)=>forged(c)[i]?button('fit'+i,part===i?'REMOVE '+name:'FIT '+name):'').join('')||'<p>Craft components in the Weapons Factory.</p>';
    }
    if(site===7)html+=p.run?'<p>Finish the active run to launch a sortie.</p>':operations.slice(0,level).map(([name],i)=>button('op'+i,name)).join('');
    if(site===8)html+=button('trade',c.supply?'RESERVED · '+c.supply+' SCRAP':'5 ALLOY → '+(15+5*level)+' SCRAP',!!c.supply||c.funds<5);
    if(site===9)html+='<p>Fleet paint · '+paints[c.paint??0]+'</p>'+paints.slice(0,level+1).map((name,i)=>button('paint'+i,name,i===(c.paint??0))).join('');
    return html;
}

export function serviceAction(p:Progress,slot:number,id:string){
    const i=Number(id.slice(-1)), c=p.city;
    if(id.startsWith('forge'))return forge(c,i);
    if(id.startsWith('recycle'))return forge(c,i,true);
    if(id.startsWith('fit'))return fit(p,slot,c.fit?.[slot]===i?-1:i);
    if(id.startsWith('paint') && i<=c.levels[9]){c.paint=i;return true;}
    return id==='trade' && trade(c);
}
