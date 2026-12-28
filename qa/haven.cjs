// Playwright with a disposable browser profile. Serve dist as in browser.cjs.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
    try {
        const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        p.setDefaultTimeout(12000);
        await p.goto(process.env.URL||'http://127.0.0.1:4173/corebreaker/');
        const snap=name=>p.screenshot({path:(process.env.SHOTS||'.tmp')+'/'+name+'.png'});
        const tap=(key,id)=>p.tap('[data-'+key+'="'+id+'"]');
        const site=i=>tap('site',i), action=i=>tap('a',i), use=i=>tap('service',i);
        const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('corebreaker.save.v2')));
        await action('city');await action('build');
        await p.evaluate(()=>{
            const key='corebreaker.save.v2';
            const data=JSON.parse(localStorage.getItem(key));
            data.rescues=145;data.city.funds=100;data.city.levels=Array(10).fill(5);
            localStorage.setItem(key,JSON.stringify(data));
        });
        await p.reload();await action('city');
        for(let i=0;i<10;i++){
            await site(i);
            assert.equal(await p.locator('.screen').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
        }
        await use('paint3');await site(3);await use('forge0');await use('forge0');
        await use('recycle0');await tap('m','cancel');
        await site(6);await use('fit0');
        await site(8);await use('trade');
        await p.reload();await action('city');
        const {city}=await state();
        assert.deepEqual(city.fit,[0,-1,-1]);assert.equal(city.parts[0],2);
        assert.equal(city.paint,3);assert.equal(city.funds,77);
        await snap('restored');await site(6);await snap('hangar');
        await site(7);await use('op1');await tap('ship','guardian');await tap('element','fire');
        await p.waitForSelector('canvas');
        const {run}=await state();
        assert.equal(run.stage,5);assert.equal(run.operation,true);
        assert.equal(run.scrap,40);assert.equal(run.consumable,true);
        assert.equal(run.upgrades.charge,1);
        await p.waitForTimeout(1500);await snap('sortie');
        assert.deepEqual(errors,[]);
        console.log('PASS city, crafting, cancellation, fitting, trade, paint, persistence and orbital launch');
    } finally {await browser.close()}
})();
