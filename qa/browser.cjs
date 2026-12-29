// Run with Playwright installed and dist mounted under /corebreaker/.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROME, args:['--enable-unsafe-swiftshader']});
    const errors = [];
    try {
        const p = await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
        p.setDefaultTimeout(20000);
        p.on('pageerror',e=>errors.push(e.message));
        p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
        const snap = name => p.screenshot({path:(process.env.SHOTS || '.tmp')+'/'+name+'.png',timeout:30000});
        const tap = s => p.tap('['+s+']');
        await p.goto(process.env.URL || 'http://127.0.0.1:4173/corebreaker/');
        await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
        await snap('home');
        await tap('data-a=city');
        await tap('data-site="1"');
        await tap('data-a=build');
        await p.context().setOffline(true);
        const icons=await p.evaluate(async()=>{ const manifest=await (await fetch(document.querySelector("link[rel=manifest]").href)).json();return Promise.all([document.querySelector("link[rel=apple-touch-icon]").href,...manifest.icons.map(i=>i.src)].map(async src=>{const img=new Image();img.src=src;await img.decode();return img.naturalWidth})) });
        assert.deepEqual(icons,[180,192,512,512]);
        await p.reload();
        await tap('data-a=city');
        assert.equal(await p.locator('[data-site="1"]').getAttribute('aria-label'),'Field Hospital level 1');
        await snap('city');
        await p.context().setOffline(false);
        await tap('data-a=fight');
        await snap('mode');
        await tap('data-mode=quick');
        await snap('ship');
        await tap('data-ship=guardian');
        await snap('element');
        await tap('data-element=fire');
        await p.waitForSelector('canvas');
        await p.waitForTimeout(1500);
        for(const [width,height] of [[375,667],[390,844],[393,852],[430,932],[768,1024],[1280,800],[1920,1080]]) {
            await p.setViewportSize({width,height});
            await p.waitForTimeout(650);
            const rect=await p.locator('canvas').boundingBox();
            const button=await p.locator('[data-launch]').boundingBox();
            console.log(width,rect,button);
            assert(rect.width>200 && rect.y>=-1 && rect.y+rect.height<=button.y+2);
            assert(button.y+button.height<=height && button.height>=44);
            await snap('arena-'+width);
        }
        await p.setViewportSize({width:390,height:844});
        await p.waitForTimeout(800);
        await p.tap('canvas');
        await p.waitForFunction(()=>document.querySelector('[data-launch]').textContent.includes('SURGE'));
        await snap('rally');
        await p.getByText('PAUSE',{exact:true}).tap();
        await snap('pause');
        await tap('data-m=resume');
        await p.context().setOffline(true);
        await p.reload({waitUntil:'domcontentloaded'});
        await tap('data-a=continue');
        await p.waitForSelector('canvas');
        assert.deepEqual(errors,[]);
        console.log('PASS including offline Continue');
    } finally {await browser.close()}
})();
