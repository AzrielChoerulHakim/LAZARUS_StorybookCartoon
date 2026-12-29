import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const ids=['home','about','process','work','contact'];
const widths=[[320,568],[390,844],[640,800],[768,1024],[1024,768],[1440,900],[844,390]];
const base=process.env.STORYBOOK_URL||'http://127.0.0.1:8000/';
await fs.mkdir('proof',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
async function checkPage(page,width,height,motion,js=true){
  const errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failed.push(r.url()+' '+r.status())});
  await page.goto(base,{waitUntil:'load'});
  assert.equal(await page.locator('html').getAttribute('data-release'),'storybook-r10');
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('.project').count(),3);
  assert.deepEqual(await page.locator('main section').evaluateAll(s=>s.map(x=>x.id)),ids);
  assert.equal(await page.locator('header .gallery').getAttribute('href'),'https://lazaruscorp.xyz/#desain');
  assert.equal(await page.locator('#contact .button').getAttribute('href'),'https://lazaruscorp.xyz/');
  assert.equal(await page.locator('.hero .button').getAttribute('href'),'#work');
  if(js)await page.evaluate(()=>document.fonts.ready);
  for(const id of ids){
    const section=page.locator('#'+id);
    await section.scrollIntoViewIfNeeded();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+id);
    for(const img of await section.locator('img').all()){
      await img.scrollIntoViewIfNeeded();
      const src=await img.getAttribute('src');
      assert(await img.evaluate(async i=>{await i.decode();return i.naturalWidth>0;}),'Broken '+src);
    }
    if(width===320||width===390)await section.screenshot({path:'proof/'+id+'-'+width+'-'+motion+'.jpg'});
  }
  for(const d of await page.locator('.project details').all()){
    await d.locator('summary').click();
    assert.equal(await d.getAttribute('open'),'');
    await d.locator('summary').click();
    assert.equal(await d.getAttribute('open'),null);
  }
  await page.locator('.chapter-nav a[href="#work"]').click();
  assert(new URL(page.url()).hash==='#work');
  if(js){
    await page.waitForFunction(()=>document.querySelector('.chapter-nav a[aria-current="location"]')?.hash==='#work',{},{timeout:6000});
    assert.equal(await page.locator('.chapter-nav a[aria-current="location"]').count(),1);
    await page.locator('.chapter-nav a[href="#about"]').click();
    await page.waitForFunction(()=>document.querySelector('.chapter-nav a[aria-current="location"]')?.hash==='#about',{},{timeout:6000});
    if(motion==='reduce'||width<=760||height<=520){
      const shifts=await page.locator('.scene-art').evaluateAll(nodes=>nodes.map(n=>parseFloat(getComputedStyle(n).getPropertyValue('--scene-shift'))||0));
      assert(shifts.every(x=>x===0),'Static art still shifted');
    }
    assert.equal(await page.locator('main img[src$="pipit.svg"]').count(),0);
    assert.equal(await page.locator('.wordmark img[src$="pipit.svg"]').count(),1);
    const art=page.locator('.hero-art .scene-image');
    const initial=await art.evaluate(b=>b.offsetWidth);
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.evaluate(()=>window.scrollTo(0,400));
    await page.evaluate(()=>window.scrollTo(0,0));
    assert.equal(await art.evaluate(b=>b.offsetWidth),initial);
    await page.waitForFunction(()=>document.querySelector('.chapter-nav a[aria-current="location"]')?.hash==='#home');
    if(width===320||width===390){
      await page.addStyleTag({content:'html{font-size:200%}'});
      const reflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&r.width>0&&!e.closest('.scene-art')}).map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',right:Math.round(e.getBoundingClientRect().right)})).slice(0,12)}));
      assert(reflow.scroll<=reflow.width+1,'200% text overflow: '+JSON.stringify(reflow));
    }
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(failed,[]);
}
try{
  for(const [width,height] of widths){
    for(const motion of ['reduce','no-preference']){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:motion,hasTouch:width<=640});
      await checkPage(page,width,height,motion);
      await page.close();
      const shot=await browser.newPage({viewport:{width,height},reducedMotion:motion});
      await shot.goto(base,{waitUntil:'load'});
      await shot.evaluate(async()=>{await document.fonts.ready;for(const i of document.images){i.loading='eager';await i.decode()}});
      await shot.screenshot({path:'proof/full-'+width+'x'+height+'-'+motion+'.jpg',fullPage:true});
      await shot.close();
      console.log('PASS',width,height,motion);
    }
  }
  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await checkPage(staticPage,390,844,'no-js',false);
  await staticPage.close();
  const keyboard=await browser.newPage({viewport:{width:390,height:844}});
  await keyboard.goto(base);
  await keyboard.keyboard.press('Tab');
  assert(await keyboard.locator('.skip').evaluate(e=>e===document.activeElement));
  await keyboard.keyboard.press('Enter');
  assert.equal(new URL(keyboard.url()).hash,'#main');
  await keyboard.route('**/*.woff2',r=>r.abort());
  await keyboard.reload();
  await keyboard.addStyleTag({content:'*{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}'});
  assert(await keyboard.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fallback and text-spacing overflow');
  await keyboard.close();
} finally { await browser.close(); }
