import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('proof',{recursive:true});
const browser=await chromium.launch();
try {
 for(const [width,height] of [[320,780],[390,844],[640,800],[768,1024],[1024,768],[1440,900],[844,390]]) {
  for(const motion of ['reduce','no-preference']) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:motion});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
   assert.equal(await p.locator('html').getAttribute('data-release'),'storybook-portfolio-r5-20261208');
   assert.match(await p.locator('h1').innerText(),/Nara/);
   assert.equal(await p.locator('header .gallery').getAttribute('href'),'https://lazarusdev.vercel.app/#desain');
   assert.equal(await p.locator('.portrait-photo img').count(),1);
   assert.equal(await p.locator('.portrait-photo a.source').getAttribute('href'),'https://commons.wikimedia.org/wiki/File:Woman_in_Eyeglasses_(7).jpg');
   assert.match(await p.locator('.portrait-photo figcaption').innerText(),/bukan Nara/);
   assert.deepEqual(await p.locator('.cover-art [data-pose], .chapter [data-pose], #contact [data-pose]').evaluateAll(els=>els.map(e=>e.dataset.pose)),['stride','pin','draw','present','wave']);
   for(const pose of ['stride','pin','draw','present','wave'])assert(await p.locator('[data-pose="'+pose+'"] .actor-head').count()>0);
   if(motion==='reduce')assert.equal(await p.locator('.cover-art .actor-head').evaluate(e=>getComputedStyle(e).animationName),'none');
   assert.equal(await p.locator('.cover-art .walk-leg').count(),2);
   if(motion==='reduce'){assert.equal(await p.locator('.cover-art svg[data-scrub]').count(),0);assert(await p.locator('.cover-art .replay').isHidden())}
   await p.locator('#cover .start').click();await p.waitForFunction(()=>location.hash==='#about');
   for(const id of ['cover','about','process','work-intro','work','contact']) {
    await p.locator('#'+id).scrollIntoViewIfNeeded();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+id);
    if(width===320||width===390)await p.locator('#'+id).screenshot({path:'proof/'+id+'-'+width+'-'+motion+'.png'});
   }
   for(const id of ['about','process','work','process','about']) {
    await p.locator('nav a[href="#'+id+'"]').click();
    await p.waitForFunction(id=>location.hash==='#'+id,id);
    await p.waitForFunction(id=>document.querySelector('nav a[href="#'+id+'"]').getAttribute('aria-current')==='location',id);
   }
   for(const detail of await p.locator('.project details').all()) {
    await detail.locator('summary').click();assert.equal(await detail.getAttribute('open'),'');
    await detail.locator('summary').click();assert.equal(await detail.getAttribute('open'),null);
   }
   await p.locator('.reread').click();await p.waitForFunction(()=>location.hash==='#cover');
   assert.deepEqual(errors,[]);
   if(width===390&&motion==='no-preference'){
    const replay=p.locator('.cover-art .replay');
    await replay.scrollIntoViewIfNeeded();await replay.click();
    await p.waitForFunction(()=>document.querySelector('.cover-art svg').dataset.playback==='playing');
    await p.waitForFunction(()=>document.querySelector('.cover-art svg').dataset.playback==='complete');
    assert.equal(await p.locator('.cover-art svg').getAttribute('data-motion-progress'),'1.000');
   }
   if(width===1440&&motion==='no-preference'){
    await p.locator('#process').scrollIntoViewIfNeeded();
    await p.waitForFunction(()=>document.querySelector('.stage').dataset.scene==='1');
    assert.equal(await p.locator('.stage-art > svg.active [data-pose]').getAttribute('data-pose'),'draw');
    const move=async fraction=>{await p.evaluate(f=>{const r=document.querySelector('#process').getBoundingClientRect();window.scrollTo({top:scrollY+r.top-innerHeight*.4+r.height*f,behavior:'instant'})},fraction);await p.waitForFunction(f=>Math.abs(Number(document.querySelector('.stage-art > svg.active').dataset.motionProgress)-f)<.09,fraction)};
    await move(.23);const a=await p.locator('.stage-art > svg.active').getAttribute('data-motion-progress');
    await move(.72);const b=await p.locator('.stage-art > svg.active').getAttribute('data-motion-progress');assert(Number(b)>Number(a));
    await move(.23);assert(Math.abs(Number(await p.locator('.stage-art > svg.active').getAttribute('data-motion-progress'))-Number(a))<.09);
    await p.screenshot({path:'proof/acting-draw-mid.png'});
    await p.locator('#about').scrollIntoViewIfNeeded();
    await p.waitForFunction(()=>document.querySelector('.stage').dataset.scene==='0');
    assert.equal(await p.locator('.stage-art > svg.active [data-pose]').getAttribute('data-pose'),'pin');
   }
   await p.screenshot({path:'proof/full-'+width+'x'+height+'-'+motion+'.png',fullPage:true});await p.close();
  }
 }
 const photoPage=await browser.newPage({viewport:{width:1440,height:900}});
 await photoPage.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
 await photoPage.waitForFunction(()=>{const img=document.querySelector('.portrait-photo img');return img.complete&&img.naturalWidth>0},null,{timeout:45000});
 await photoPage.close();
 const fallback=await browser.newPage({viewport:{width:390,height:844}});
 await fallback.route('https://upload.wikimedia.org/**',r=>r.abort());
 await fallback.goto('http://127.0.0.1:8000/');
 await fallback.waitForFunction(()=>document.querySelector('.portrait-photo').dataset.photo==='unavailable');
 assert(await fallback.locator('.portrait-fallback').isVisible());
 await fallback.close();
 const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:780}});
 await p.goto('http://127.0.0.1:8000/');assert.equal(await p.locator('.project').count(),3);assert.equal(await p.locator('[data-scrub]').count(),0);assert(await p.locator('.cover-art .replay').isHidden());
 await p.locator('.project details summary').first().click();assert.equal(await p.locator('.project details').first().getAttribute('open'),'');await p.close();
}finally{await browser.close()}
