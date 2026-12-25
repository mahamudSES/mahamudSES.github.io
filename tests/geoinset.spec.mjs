import { test, expect } from '@playwright/test';

for (const width of [375, 1280]) {
  test('GeoInset card and example maps at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#projects');
    const card = page.locator('#projects article').first();
    await expect(card.getByRole('heading')).toHaveText('GeoInset Bangladesh');
    await expect(card.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/mahamudSES/geoinset-bangladesh');
    await expect(card.getByRole('link', { name: /Open in Colab/ })).toHaveAttribute('href', /geoinset-bangladesh\/blob\/main\/GeoInset_Bangladesh.ipynb$/);
    await card.getByRole('link', { name: /View map examples/ }).click();
    await expect(page).toHaveURL(/\/projects\/geoinset-bangladesh\/$/);
    await expect(page.locator('h1')).toHaveText('GeoInset Bangladesh');
    await expect(page.locator('article')).toHaveCount(3);
    await expect(page.locator('figure img')).toHaveCount(6);
    for (const img of await page.locator('figure img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
      expect(await img.locator('..').getAttribute('href')).toBe(await img.getAttribute('src'));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('link', { name: /All projects/ }).click();
    await expect(page).toHaveURL(/\/#projects$/);
  });
}
