import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('proof',{recursive:true});
const browser=await chromium.launch();
try {
  for (const [width,height] of [[320,568],[390,844],[640,800],[768,1024],[1024,768],[1440,900],[844,390]]) {
    for (const motion of ['reduce','no-preference']) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('html').getAttribute('data-release'),'storybook-crayon-world-r8-20261208');
      assert.equal(await page.locator('header .gallery').getAttribute('href'),'https://lazarusdev.vercel.app/#desain');
      assert.equal(await page.locator('.project').count(),3);
      assert.equal(await page.locator('.portrait-pipit').count(),0);
      assert.equal(await page.locator('.project-copy').count(),3);
      assert.equal(await page.locator('.crayon-world').count(),1);
      assert.equal(await page.locator('.world-section').count(),3);
      assert(await page.locator('.landscape').evaluate(el=>Math.abs(el.getBoundingClientRect().width-innerWidth)<2),'hero is full width');
      const env=await page.evaluate(async()=>{const urls=['assets/paper.svg','assets/verge.svg'];return Promise.all(urls.map(async src=>{const img=new Image();img.src=src;await img.decode();return img.naturalWidth>0}))});
      assert(env.every(Boolean),'environment assets decode');
      if(width>=1100){const marginSafe=await page.locator('.world-section').evaluateAll(els=>els.every(e=>{const s=getComputedStyle(e,'::before');const gutter=parseFloat(s.width);const r=e.querySelector('.wrap').getBoundingClientRect();return r.left>=gutter+10&&innerWidth-r.right>=gutter+10}));assert(marginSafe,'environment overlaps readable content')}
      const positions=await page.locator('.project').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom}}));
      for(let i=1;i<positions.length;i++)assert(positions[i].top>=positions[i-1].bottom-1,'project overlap');
      assert.match(await page.locator('.portrait-photo figcaption').innerText(),/bukan Nara/);
      assert.equal(await page.locator('.hero a.button').getAttribute('href'),'#work');
      for (const id of ['home','about','work','process','contact']) {
        await page.locator('#'+id).scrollIntoViewIfNeeded();
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+id);
        if((width===320||width===390))await page.locator('#'+id).screenshot({path:'proof/'+id+'-'+width+'-'+motion+'.png'});
      }
      assert.equal(await page.locator('h1').evaluate(el=>getComputedStyle(el).fontFamily.split(',')[0].trim()),'Georgia','stylesheet must load');
      const assets=await page.locator('img[src^="assets/"]').all();
      for(const asset of assets){
        const src=await asset.getAttribute('src');
        await asset.scrollIntoViewIfNeeded();
        try { await asset.evaluate(img=>img.decode()); } catch(e) { throw new Error('Cannot decode '+src+': '+e.message); }
        assert(await asset.evaluate(img=>img.naturalWidth>0),'Broken '+src);
      }
      await page.locator('nav a[href="#work"]').click();await page.waitForFunction(()=>location.hash==='#work');
      for(const d of await page.locator('.project details').all()){await d.locator('summary').click();assert.equal(await d.getAttribute('open'),'');await d.locator('summary').click();assert.equal(await d.getAttribute('open'),null)}
      assert.equal(await page.locator('#contact a.button').getAttribute('href'),'https://lazarusdev.vercel.app/');
      assert.deepEqual(errors,[]);
      await page.screenshot({path:'proof/full-'+width+'x'+height+'-'+motion+'.png',fullPage:true});
      await page.close();
    }
  }
  const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
  await p.goto('http://127.0.0.1:8000/');assert.equal(await p.locator('.project').count(),3);
  await p.locator('nav a[href="#work"]').click();await p.waitForFunction(()=>location.hash==='#work');
  await p.locator('.project summary').first().click();assert.equal(await p.locator('.project details').first().getAttribute('open'),'');await p.close();
  const photo=await browser.newPage({viewport:{width:390,height:844}});
  await photo.goto('http://127.0.0.1:8000/');await photo.locator('#portrait').scrollIntoViewIfNeeded();
  await photo.waitForFunction(()=>{const i=document.querySelector('#portrait');return i.complete&&i.naturalWidth>0},null,{timeout:45000});await photo.close();
  const fallback=await browser.newPage({viewport:{width:390,height:844}});
  await fallback.route('https://upload.wikimedia.org/**',r=>r.abort());
  await fallback.goto('http://127.0.0.1:8000/');await fallback.locator('.photo-frame').scrollIntoViewIfNeeded();
  await fallback.waitForFunction(()=>!document.querySelector('.photo-error').hidden);assert(await fallback.locator('.photo-error').isVisible());await fallback.close();
}finally{await browser.close()}
