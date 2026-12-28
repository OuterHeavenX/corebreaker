import { districts, prices } from './city';
import type { Progress } from './types';

const repeat=(n:number, render:(i:number)=>string)=>Array.from({length:n},(_,i)=>render(i)).join('');
const roof = [
    '<path d="M21 0v-12h7v10m4 0v-18h5V0"/>',
    '<path fill="#ff8977" d="M27 -14h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>',
    '<circle cx="30" cy="-5" r="9" fill="#83dbff"/><ellipse cx="30" cy="-5" rx="14" ry="4" fill="none" stroke="#fff"/>',
    '<path d="M16 0v-16h5V0m4 0v-10h6V0m4 0v-19h6V0"/>',
    '<path fill="#ffe694" d="M25 2l9-23-1 12h6L27 6l2-8z"/>',
    '<path d="M22 0v-12l-8-7 2-2 11 6h6l10-6 2 2-8 8V0"/>',
    '<path d="M10 0l10-12h22L52 0z"/><path d="M21 1v-8h19v8" fill="#081824"/>',
    '<path d="M27 0v-13l-9-7q0 19 20 11l-9-5V0"/><circle cx="32" cy="-20" r="2" fill="white"/>',
    '<path d="M7 -3h46v4H7zM14-8h32l6 4H8z"/>',
    '<path fill="#76dab0" d="M12 0l7-12 6 10 6-19 7 17 4-8 6 12z"/>'
];
function tower(i:number,n:number) {
    const h=18+(i*7%13)+n*5;
    const w=[17,20,13,20,16,12,22,14,21,17][i];
    return `<svg viewBox="0 0 60 86" aria-hidden="true">
    <path d="M0 74l29-10 31 10-30 11z" fill="#204458" stroke="#457188"/>
    <g transform="translate(0 ${75-h})">
    <path d="M${30-w} 0L30 5v${h}l-${w}-6z" fill="${n?'#386780':'#263443'}"/>
    <path d="M30 5l${w}-5v${h-1}l-${w} 6z" fill="#081628"/>
    <path d="M${30-w} 0l${w}-6 ${w} 6-${w} 5z" fill="#718b9d"/>
    <g fill="#aec8d3">${roof[i]}</g>
    ${repeat(Math.floor((h-6)/5),j=>repeat(6,k=>`<rect x="${30+(k-3)*w/3+1}" y="${7+j*5-Math.abs(k-2.5)*1.6}" width="${w/3-1.6}" height="2.4" fill="${(k*7+j*3+i)%8<n+1?(j%3?'#60edff':'#ffdb88'):'#102033'}"/>`))}
    ${!n?`<path stroke="#c48958" fill="none" d="M10 0v${h}L22 4v${h}L10 0"/><path d="M34 2l-4 8 4 1-6 12" stroke="#070d19" stroke-width="2" fill="none"/>`:
    `<path d="M${30-w} 0l${w} 5 ${w}-5" stroke="#6dfaff" fill="none"/>`}
    </g></svg>`;
}
export function cityView(p: Progress, selected:number) {
    const {funds,levels}=p.city;
    const total=levels.reduce((a,b)=>a+b,0);
    const n=levels[selected],cost=prices[n];
    const capacity=25+25*levels[0];
    return `<section class="city ${p.settings.reducedMotion?'still':''}">
    <div class="census"><b>HAVEN  /  ${total*2}%</b><span>${funds} ALLOY</span></div>
    <p>${Math.min(capacity,p.rescues)} / ${capacity} housed · ${Math.max(0,p.rescues-capacity)} in shelters</p>
    <div class="sky" style="--light:${total/65}">
    <svg viewBox="0 0 340 260" aria-hidden="true" class="vista" preserveAspectRatio="none">
    <circle cx="244" cy="37" r="21" fill="#afdbea"/>
    <ellipse cx="244" cy="37" rx="52" ry="5" transform="rotate(-19 244 37)" fill="none" stroke="#bfeedf"/>
    ${repeat(44,i=>`<rect x="${i*8}" y="${27+(i*71%43)}" width="${6+i%7}" height="144" fill="${i%2?'#143448':'#0a253a'}"/>`)}
    <path d="M0 127h340M0 133h340" stroke="#638289"/>
    <path class="train" d="M0 130h41m2 0h14" stroke="#ffdc9f" stroke-width="4"/>
    <path class="drone" d="M0 21h9l5 2h-9z" fill="#b2ffff"/>
    ${levels[5]?`<path d="M-10 94Q170 -56 350 94" stroke="#80ffff" fill="none"/>`:''}</svg>
    ${districts.map((d,i)=>`<button data-site="${i}" aria-label="${d[0]} level ${levels[i]}" aria-pressed="${i===selected}">${tower(i,levels[i])}<small>${d[1]} ${levels[i]}</small></button>`).join('')}
    </div>
    <h3>${districts[selected][0]} · ${n}/5</h3>
    <p>Per level · ${districts[selected][2]}</p>
    <div class="actions"><button data-a="build" class="primary" ${!cost||funds<cost?'disabled':''}>${cost?'UPGRADE · '+cost+' ALLOY':'RESTORED'}</button>
    <button data-a="fight">${p.run?'CONTINUE':'DEPLOY'}</button><button data-a="back">BACK</button></div>
    <p>Clear a stage for 5 alloy or a boss for 12. Each rescue adds 2 at run end.</p></section>`;
}
