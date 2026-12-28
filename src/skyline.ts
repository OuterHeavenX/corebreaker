import { districts, price } from "./city";
import { services } from "./services";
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
    <g class="building" transform="translate(0 ${75-h})">
    <path d="M${30-w} 0L30 5v${h}l-${w}-6z" fill="${n?'#386780':'#263443'}"/>
    <path d="M30 5l${w}-5v${h-1}l-${w} 6z" fill="#081628"/>
    <path d="M${30-w} 0l${w}-6 ${w} 6-${w} 5z" fill="#718b9d"/>
    <g class="${i===7?"dish":"antenna"}" fill="#aec8d3">${roof[i]}</g>
    ${repeat(Math.floor((h-6)/5),j=>repeat(6,k=>`<rect x="${30+(k-3)*w/3+1}" y="${7+j*5-Math.abs(k-2.5)*1.6}" width="${w/3-1.6}" height="2.4" fill="${(k*7+j*3+i)%8<n+1?(j%3?'#60edff':'#ffdb88'):'#102033'}"/>`))}
    ${!n?`<path stroke="#c48958" fill="none" d="M10 0v${h}L22 4v${h}L10 0"/><path d="M34 2l-4 8 4 1-6 12" stroke="#070d19" stroke-width="2" fill="none"/>`:
    `<path d="M${30-w} 0l${w} 5 ${w}-5" stroke="#6dfaff" fill="none"/>`}
    ${n?`<path class="signal" d="M9 0h6m28 0h6" stroke="#ff9570" stroke-width="2"/><path d="M30 6v${h-2}" stroke="#6ff5ff" opacity=".55"/>`:""}</g></svg>`;
}
function panorama(total:number,population:number,shield:number){
    const busy=Math.min(8,Math.floor(population/5)+Math.floor(total/8));
    return `<svg viewBox="0 0 340 320" aria-hidden="true" class="vista" preserveAspectRatio="none">
    <defs>
    <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#6de4ff" stop-opacity="0"/><stop offset=".6" stop-color="#9ae8ff" stop-opacity=".26"/><stop offset="1" stop-color="#071424" stop-opacity=".96"/></linearGradient>
    <radialGradient id="sun"><stop stop-color="#fff5d4"/><stop offset=".38" stop-color="#ffbe87" stop-opacity=".53"/><stop offset="1" stop-color="#ffb794" stop-opacity="0"/></radialGradient>
    </defs>
    <circle class="sun" cx="244" cy="35" r="82" fill="url(#sun)"/>
    <circle cx="244" cy="35" r="18" fill="#f5ede0"/>
    <g transform="rotate(-16 244 35)" fill="none" stroke="#bfeedf">
    <ellipse cx="244" cy="35" rx="61" ry="6"/><ellipse cx="244" cy="35" rx="64" ry="8"/>
    <path d="M182 34h18m82 7h12" stroke-width="5"/></g>
    ${repeat(55,i=>`<circle cx="${i*73%340}" cy="${i*43%73}" r=".6" fill="#fff"/>`)}
    ${repeat(46,i=>{
        const y=48+(i*71%45)-total*(i%3)*.22;
        return `<path d="M${i*8} ${y}v-7v7h${7+i%7}v240h-13z" fill="${i%2?'#143448':'#0a253a'}" stroke="#1a3a4c"/>
        <path d="M${i*8+2} ${y+3}v30" stroke="#ffdc9b" stroke-dasharray="1 3" opacity="${total/65}"/>`;
    })}
    <path d="M0 26h340v294H0z" fill="url(#mist)"/>
    ${shield?`<path class="signal" d="M-10 68Q170 -54 350 68" stroke="#80ffff" stroke-width="${shield*.45}" fill="none"/>`:''}
    <path d="M0 178h340M0 187h340" stroke="#729ba9"/>
    <path class="train" d="M0 182h40m2 0h20m2 0h12" stroke="#ffdc9f" stroke-width="4"/>
    <g class="drone"><path d="M0 26h16l-5 4H5z" fill="#94deef"/><path d="M5 32l-7 27h24l-11-27" fill="#85ffff" opacity=".23"/></g>
    ${repeat(busy+1,i=>`<g class="fly" style="animation-delay:-${i*3}s;animation-duration:${11+i}s"><path d="M0 ${12+i*5}h11l5 2H3z" fill="#cafaff"/><circle class="signal" cx="1" cy="${13+i*5}" r="1.5" fill="${i?'#61faff':'#ff5040'}"/></g>`)}
    ${repeat(4,i=>`<ellipse class="smoke" cx="${215+i*2}" cy="88" rx="6" ry="9" fill="#93a3b5" style="animation-delay:-${i}s"/>`)}
    ${busy?'<text class="signal" x="12" y="40" font-size="8" letter-spacing="2" fill="#a1ffee">HAVEN AIR</text>':''}
    <path stroke="#598896" d="M0 288h340"/>
    ${repeat(busy*2,i=>`<path class="walk" style="animation-delay:-${i*4}s" d="M0 280v5m-2 3 2-4 2 4" stroke="#e1cb9c" stroke-width="1.5"/>`)}
    <g class="rain" stroke="#b9e4ff" opacity=".18">${repeat(88,i=>`<path d="M${i*73%360} ${i*43%370-50}l-3 9"/>`)}</g>
    </svg>`;
}
export function cityView(p: Progress, selected:number,slot=0,constructing=false) {
    const {funds,levels}=p.city;
    const total=levels.reduce((a,b)=>a+b,0);
    const n=levels[selected],cost=price(p.city,selected);
    const capacity=25+25*levels[0];
    return `<section class="city ${p.settings.reducedMotion?'still':''}">
    <div class="census"><b>HAVEN  /  ${total*2}%</b><span>${funds} ALLOY</span></div>
    <div class="restore"><i style="width:${total*2}%"></i></div>
    <p>${Math.min(capacity,p.rescues)} / ${capacity} housed · ${Math.max(0,p.rescues-capacity)} in shelters</p>
    <div class="sky" style="--light:${total/90}">
    ${panorama(total,p.rescues,levels[5])}
    ${districts.map((d,i)=>`<button data-site="${i}" class="${constructing&&selected===i?'rising':''}" aria-label="${d[0]} level ${levels[i]}" aria-pressed="${i===selected}">${tower(i,levels[i])}<small>${d[1]} ${levels[i]}</small></button>`).join('')}
    </div>
    <h3>${districts[selected][0]} · ${n}/5</h3>
    <p>Per level · ${districts[selected][2]}</p>
    <div class="actions"><button data-a="build" class="primary" ${!cost||funds<cost?'disabled':''}>${cost?'UPGRADE · '+cost:'RESTORED'}</button>
    <button data-a="fight">${p.run?'CONTINUE':'DEPLOY'}</button><button data-a="back">BACK</button></div>
    <div class="services">${services(p,selected,slot)}</div>
    <p>Earn 5 alloy per stage or 12 per boss. Each rescue adds 2 at run end. Daily battles use standard equipment.</p></section>`;
}
