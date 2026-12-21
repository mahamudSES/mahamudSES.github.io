import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const dir='badge-evidence';
test.describe.configure({mode:'parallel',timeout:65000});
test.beforeEach(async()=>{await mkdir(dir,{recursive:true})});
function net(page){
  const requests=[];
  const relevant=u=>/https:\/\/[^/]*(?:linkedin\.com|licdn\.com)\//.test(u);
  const clean=u=>{try{const {origin,pathname}=new URL(u);return origin+pathname}catch{return u}};
  page.on('response',r=>{if(relevant(r.url()))requests.push({url:clean(r.url()),status:r.status()})});
  page.on('requestfailed',r=>{if(relevant(r.url()))requests.push({url:clean(r.url()),failure:r.failure()?.errorText})});
  return requests;
}
async function inspect(page){
  const frames=[];
  for(const f of page.frames()){
    try{
      frames.push(await f.evaluate(()=>({
        url:location.origin+location.pathname,
        state:document.body?.dataset.badgeState||null,
        text:document.body?.innerText?.slice(0,350),
        images:[...document.images].filter(i=>/(profile-displayphoto|profile-framedphoto|profile-photo)/i.test(i.currentSrc||i.src)).map(i=>({alt:i.alt,loaded:i.complete&&i.naturalWidth>20&&i.naturalHeight>20,width:i.naturalWidth,height:i.naturalHeight}))
      })));
    }catch(e){frames.push({error:String(e)})}
  }
  return frames;
}
test('official badge in clean logged-out browser, unscaled control',async({page,context})=>{
  const requests=net(page);
  expect((await context.cookies('https://www.linkedin.com')).length).toBe(0);
  await page.goto('/linkedin-badge-experiment.html');
  await page.waitForTimeout(18500);
  await page.screenshot({path:dir+'/01-official-badge-logged-out.png',fullPage:true});
  const details=await inspect(page);
  const result={loggedOut:true,requests,frames:details,avatarLoaded:details.some(f=>f.images?.some(i=>i.loaded))};
  await writeFile(dir+'/01-official-badge.json',JSON.stringify(result,null,2));
  console.log('EXPERIMENT_CONTROL '+JSON.stringify(result));
});
test('desktop hover with official badge and unchanged card dimensions',async({page,context})=>{
  const requests=net(page);
  expect((await context.cookies('https://www.linkedin.com')).length).toBe(0);
  await page.setViewportSize({width:1280,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const card=page.locator('.connect-phone[data-profile=linkedin]');
  await card.scrollIntoViewIfNeeded();
  const before=await card.boundingBox();
  await card.hover();
  await expect(card.locator('.phone-preview')).toHaveCSS('opacity','1');
  await page.waitForTimeout(19000);
  const after=await card.boundingBox();
  expect(after.width).toBeCloseTo(before.width,1);
  expect(after.height).toBeCloseTo(before.height,1);
  await page.locator('#contact').screenshot({path:dir+'/02-desktop-hover.png'});
  const details=await inspect(page);
  const result={loggedOut:true,requests,state:await card.getAttribute('data-badge-state'),before,after,frames:details,avatarLoaded:details.some(f=>f.images?.some(i=>i.loaded))};
  await writeFile(dir+'/02-desktop-hover.json',JSON.stringify(result,null,2));
  console.log('EXPERIMENT_DESKTOP '+JSON.stringify(result));
  await page.locator('#contact h2').hover();
  await expect(card.locator('.phone-preview')).toHaveCSS('opacity','0');
});
test('mobile inline tap, no dialog, same card size and official badge',async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  expect((await ctx.cookies('https://www.linkedin.com')).length).toBe(0);
  const page=await ctx.newPage(),requests=net(page);
  await page.goto('/');
  const card=page.locator('.connect-phone[data-profile=linkedin]');
  await card.scrollIntoViewIfNeeded();
  const before=await card.boundingBox();
  await card.locator('.phone-trigger').tap();
  await expect(card).toHaveClass(/is-inline-open/);
  await expect(page.locator('.phone-dialog')).not.toBeVisible();
  await page.waitForTimeout(19000);
  const after=await card.boundingBox();
  expect(after.width).toBeCloseTo(before.width,1);
  expect(after.height).toBeCloseTo(before.height,1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:dir+'/03-mobile-inline.png'});
  const details=await inspect(page);
  const result={loggedOut:true,requests,state:await card.getAttribute('data-badge-state'),before,after,frames:details,avatarLoaded:details.some(f=>f.images?.some(i=>i.loaded))};
  await writeFile(dir+'/03-mobile-inline.json',JSON.stringify(result,null,2));
  console.log('EXPERIMENT_MOBILE '+JSON.stringify(result));
  await expect(card.locator('.phone-cta')).toHaveAttribute('href',/linkedin\.com\/in\/mdmahamudhasan/);
  await card.locator('.phone-top').tap();
  await expect(card).not.toHaveClass(/is-inline-open/);
  await ctx.close();
});
test('blocked LinkedIn script keeps original profile preview and link',async({page})=>{
  await page.route('https://platform.linkedin.com/**',r=>r.abort());
  await page.goto('/');
  const card=page.locator('.connect-phone[data-profile=linkedin]');
  await card.hover();
  await expect(card.locator('.phone-preview')).toHaveCSS('opacity','1');
  await expect.poll(()=>card.getAttribute('data-badge-state')).toMatch(/script-error|fallback-timeout/);
  await expect(card.locator('.phone-avatar')).toHaveText('MH');
  await expect(card.locator('.phone-avatar')).toHaveCSS('visibility','visible');
  await expect(card.locator('.phone-trigger')).toHaveAttribute('href',/linkedin\.com\/in\/mdmahamudhasan/);
  await page.locator('#contact').screenshot({path:dir+'/04-blocked-script-fallback.png'});
  console.log('EXPERIMENT_FALLBACK passed');
});
