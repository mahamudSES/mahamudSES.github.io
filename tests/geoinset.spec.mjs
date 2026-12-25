import { test, expect } from '@playwright/test';

for (const width of [375, 1280]) {
  test('GeoInset carousel and README-style examples at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#projects');
    const card = page.locator('#projects article').first();
    await expect(card.getByRole('heading')).toHaveText('GeoInset Bangladesh');
    await expect(card.getByRole('link', { name: 'Explore repository' })).toHaveAttribute('href', 'https://github.com/mahamudSES/geoinset-bangladesh');
    await expect(card.locator('.settling-track img')).toHaveCount(3);
    await card.getByRole('button', { name: 'Show Barishal city map' }).click();
    await expect(card.getByRole('button', { name: 'Show Barishal city map' })).toHaveAttribute('aria-pressed','true');
    await expect(card.locator('.settling-track img.active')).toHaveAttribute('src', '/images/geoinset/barishal.jpg');
    await expect(page).toHaveURL(/\/#projects$/);
    if (width > 700) {
      // Move the pointer out first so we compare the resting and hovered card.
      await page.locator('#projects .section-head').hover();
      const resting = await card.evaluate(el => getComputedStyle(el).borderTopColor);
      await card.locator('.project-note').hover();
      await expect.poll(() => card.evaluate(el => getComputedStyle(el).borderTopColor)).not.toBe(resting);
    }
    await card.locator('.project-note').click();
    await expect(page).toHaveURL(/\/projects\/geoinset-bangladesh\/$/);
    await expect(page.locator('h1')).toHaveText('GeoInset Bangladesh');
    await expect(page.getByRole('link', { name: 'Open In Colab' })).toHaveAttribute('href', /geoinset-bangladesh\/blob\/main\/GeoInset_Bangladesh.ipynb$/);
    await expect(page.getByRole('link', { name: 'Explore repository' })).toHaveAttribute('href', 'https://github.com/mahamudSES/geoinset-bangladesh');
    await expect(page.locator('.readme-page .map-case')).toHaveCount(3);
    await expect(page.locator('figure img')).toHaveCount(6);
    for (const img of await page.locator('figure img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
      expect(await img.locator('..').getAttribute('href')).toBe(await img.getAttribute('src'));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('link', { name: /← Portfolio/ }).click();
    await expect(page).toHaveURL(/\/#projects$/);
    await page.getByRole('link', { name: 'GeoInset Bangladesh' }).click();
    await expect(page).toHaveURL(/\/projects\/geoinset-bangladesh\/$/);
  });
}
