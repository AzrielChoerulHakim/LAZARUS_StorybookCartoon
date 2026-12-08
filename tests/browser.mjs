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
   assert.equal(await p.locator('html').getAttribute('data-release'),'storybook-kartun-r1-20261208');
   assert.equal((await p.locator('h1').innerText()).replace(/\s+/g,' ').trim(),'Storybook Kartun');
   assert.equal(await p.locator('main .chapter').count(),4);
   assert.equal(await p.locator('header a.gallery').getAttribute('href'),'https://lazarusdev.vercel.app/#desain');
   for(const id of ['cover','one','two','three','four','end']) {
    await p.locator('#'+id).scrollIntoViewIfNeeded();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+id);
    if((width===320||width===390)&&motion==='reduce')await p.locator('#'+id).screenshot({path:'proof/'+id+'-'+width+'.png'});
   }
   await p.locator('a[href="#one"].start').click();
   await p.waitForFunction(()=>location.hash==='#one');
   const note=p.locator('#shell-note');
   await note.locator('summary').click();assert.equal(await note.getAttribute('open'),'');
   await note.locator('summary').click();assert.equal(await note.getAttribute('open'),null);
   await p.locator('a[href="#cover"].reread').click();await p.waitForFunction(()=>location.hash==='#cover');
   assert.deepEqual(errors,[]);
   await p.screenshot({path:'proof/full-'+width+'x'+height+'-'+motion+'.png',fullPage:true});await p.close();
  }
 }
 const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:780}});
 await p.goto('http://127.0.0.1:8000/');assert.equal(await p.locator('main .chapter').count(),4);
 await p.locator('#shell-note summary').click();assert.equal(await p.locator('#shell-note').getAttribute('open'),'');await p.close();
}finally{await browser.close()}
