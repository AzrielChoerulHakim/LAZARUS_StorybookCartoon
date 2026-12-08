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
   assert.equal(await p.locator('html').getAttribute('data-release'),'storybook-portfolio-r2-20261208');
   assert.match(await p.locator('h1').innerText(),/Nara/);
   assert.equal(await p.locator('header .gallery').getAttribute('href'),'https://lazarusdev.vercel.app/#desain');
   await p.locator('#cover .start').click();await p.waitForFunction(()=>location.hash==='#about');
   for(const id of ['cover','about','process','work','contact']) {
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
   await p.screenshot({path:'proof/full-'+width+'x'+height+'-'+motion+'.png',fullPage:true});await p.close();
  }
 }
 const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:780}});
 await p.goto('http://127.0.0.1:8000/');assert.equal(await p.locator('.project').count(),3);
 await p.locator('.project details summary').first().click();assert.equal(await p.locator('.project details').first().getAttribute('open'),'');await p.close();
}finally{await browser.close()}
