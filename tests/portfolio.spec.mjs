import { test, expect } from '@playwright/test';
import { showSettlingProject } from '../src/data/features.js';
test('desktop home, verified content, media, theme and CV', async ({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await expect(page.getByRole('heading',{name:'Md Mahamud Hasan.'})).toBeVisible();
 if(showSettlingProject) await expect(page.getByText(/synthetic data only/i)).toBeVisible();
 await expect(page.getByText(/publication/i)).toHaveCount(0);
 for(const image of await page.locator('main img').all()){await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);}
 await page.getByRole('button',{name:'Switch to dark theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('link',{name:'View academic CV'}).click();await expect(page).toHaveURL(/\/cv\//);await expect(page.getByRole('button',{name:'Print / Save PDF'})).toBeVisible();
 expect(errors).toEqual([]);
});
test('mobile menu, contact and overflow',async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await page.getByRole('button',{name:'Open menu'}).click();await expect(page.getByRole('navigation')).toBeVisible();
 await page.getByRole('navigation').getByRole('link',{name:'Contact'}).click();await expect(page).toHaveURL(/#contact$/);await expect(page.getByRole('button',{name:'Open menu'})).toHaveAttribute('aria-expanded','false');
 await expect(page.getByRole('heading',{name:"Let's connect."})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

(showSettlingProject ? test : test.skip)('settling velocity card shows a hover cue and opens its README page',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const card=page.locator('.project-link[data-href="/observed-vs-theoretical-settling-velocity/"]');await card.scrollIntoViewIfNeeded();
 const border=()=>card.evaluate(el=>getComputedStyle(el).borderTopColor);
 const before=await border();
 await card.locator('.project-note').hover();
 await expect.poll(border).not.toBe(before);
 await card.locator('.project-note').click();
 await expect(page).toHaveURL(/\/observed-vs-theoretical-settling-velocity\/$/);
 await expect(page.getByRole('heading',{level:1,name:'Observed vs Theoretical Settling Velocity'})).toBeVisible();
});
(showSettlingProject ? test : test.skip)('repository link and carousel dots inside the card keep their own behaviour',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const card=page.locator('.project-link[data-href="/observed-vs-theoretical-settling-velocity/"]');await card.scrollIntoViewIfNeeded();
 await expect(card.locator('.settling-link')).toHaveAttribute('href','https://github.com/mahamudSES/observed-vs-theoretical-settling-velocity');
 await card.locator('.settling-dots button').nth(1).click();
 await expect(card.locator('.settling-dots button').nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(page).toHaveURL(/\/$/);
 await expect(card.getByRole('link',{name:'Observed vs. theoretical settling velocity'})).toHaveAttribute('href','/observed-vs-theoretical-settling-velocity/');
});

(showSettlingProject ? test.skip : test)('settling velocity card is switched off and its page is not published',async({page,request})=>{
 await page.goto('/');
 await expect(page.locator('#projects').getByText('Observed vs. theoretical settling velocity')).toHaveCount(0);
 await expect(page.locator('a[href*="observed-vs-theoretical-settling-velocity/"]').first()).toHaveCount(0);
 expect((await request.get('/observed-vs-theoretical-settling-velocity/')).status()).toBe(404);
});
