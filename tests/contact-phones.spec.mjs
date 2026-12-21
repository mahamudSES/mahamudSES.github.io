import {test,expect} from '@playwright/test';
const sample = {
  github:{name:'GitHub test fixture',detail:'Example API bio',repositories:8,followers:3,fetchedAt:'2026-12-20T10:00:00Z'},
  orcid:{name:'ORCID test fixture',works:2,fetchedAt:'2026-12-20T10:00:00Z'}
}; // Deliberately mocked, never published as real profile data.
test('five side-by-side phones, desktop hover and keyboard previews', async ({page}) => {
  let requests=0;
  await page.route('**/social-profiles.json', async route=>{requests++;await route.fulfill({json:sample})});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const cards=page.locator('.connect-phone');
  await expect(cards).toHaveCount(5);
  await cards.first().scrollIntoViewIfNeeded();
  const bounds=await cards.evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()));
  expect(bounds.every(b=>Math.abs(b.y-bounds[0].y)<2)).toBeTruthy();
  expect(bounds.every(b=>b.x>=0&&b.right<=1280)).toBeTruthy();
  await expect(cards.nth(1).locator('.phone-preview')).toHaveCSS('opacity','0');
  expect(requests).toBe(0);
  await cards.nth(1).hover();
  await expect(cards.nth(1).locator('.phone-preview')).toHaveCSS('opacity','1');
  await expect(cards.nth(1).locator('[data-name]')).toHaveText('GitHub test fixture');
  await expect(cards.nth(1).locator('[data-stats]')).toHaveText('8 repos · 3 followers');
  await expect(cards.nth(1)).toHaveAttribute('href','https://github.com/mahamudSES');
  await page.locator('#contact h2').hover();
  await expect(cards.nth(1).locator('.phone-preview')).toHaveCSS('opacity','0');
  await cards.nth(4).hover();
  await expect(cards.nth(4).locator('[data-stats]')).toHaveText('2 public works');
  expect(requests).toBe(1);
  await cards.nth(4).focus();await page.keyboard.press('Shift+Tab');
  await expect(cards.nth(3)).toBeFocused();
  await expect(cards.nth(3).locator('.phone-preview')).toHaveCSS('opacity','1');
  await expect(cards.nth(3).locator('[data-source]')).toHaveText('Portfolio details');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(cards).toHaveCount(5);
});
test('touchscreen row scrolls without page overflow, tap opens dismissible preview',async ({browser})=>{
  const context=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage();
  await page.route('**/social-profiles.json',route=>route.fulfill({json:sample}));
  await page.goto('/');
  const row=page.locator('.phone-row');
  await row.scrollIntoViewIfNeeded();
  expect(await row.evaluate(e=>e.scrollWidth>e.clientWidth)).toBeTruthy();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.locator('.connect-phone[data-profile=email]').tap();
  const dialog=page.locator('.phone-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link',{name:'Compose email'})).toHaveAttribute('href','mailto:mmahamud19.ses@bu.ac.bd');
  await dialog.getByRole('button',{name:'Close preview'}).tap();
  await expect(dialog).not.toBeVisible();
  await page.locator('.connect-phone[data-profile=orcid]').scrollIntoViewIfNeeded();
  await page.locator('.connect-phone[data-profile=orcid]').tap();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-stats]')).toHaveText('2 public works');
  await expect(dialog.getByRole('link',{name:'View ORCID'})).toHaveAttribute('href','https://orcid.org/0009-0005-8158-8452');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await context.close();
});
test('network failure leaves all real contact destinations usable',async ({page})=>{
  await page.route('**/social-profiles.json',route=>route.abort());
  await page.goto('/');
  const card=page.locator('.connect-phone[data-profile=github]');
  await card.hover();
  await expect(card.locator('[data-name]')).toHaveText('Md Mahamud Hasan');
  await expect(card.locator('[data-source]')).toHaveText('Portfolio details');
  await expect(card).toHaveAttribute('href','https://github.com/mahamudSES');
});
