import { test, expect } from '@playwright/test';

for (const width of [375, 1280]) {
  test('GeoInset carousel and README-style examples at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#projects');
    const card = page.locator('#projects article').first();
    await expect(card.getByRole('heading')).toHaveText('GeoInset Bangladesh');
    await expect(card.getByRole('link', { name: 'Explore repository' })).toHaveAttribute('href', 'https://github.com/mahamudSES/geoinset-bangladesh');
    await expect(card.getByRole('link', { name: 'Launch Web App' })).toHaveAttribute('href', 'https://mahamudses.github.io/geoinset-bangladesh/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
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
    await expect(page.getByRole('link', { name: 'Launch Web App' })).toHaveAttribute('href', 'https://mahamudses.github.io/geoinset-bangladesh/');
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

test.describe('GeoInset search discovery and crawlable content', () => {
  test.use({ javaScriptEnabled: false });
  test('project metadata, entity graph, image sitemap and answer content', async ({ page, request }) => {
    const base = 'https://mahamudses.github.io';
    const path = '/projects/geoinset-bangladesh/';
    const canonical = base + path;
    const repo = 'https://github.com/mahamudSES/geoinset-bangladesh';
    await page.goto(path);
    await expect(page).toHaveTitle('GeoInset Bangladesh | Free Research Sampling Map Generator');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Bangladesh research sampling and study area maps online.*Free no-code web app.*Google Colab v1\.4/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', base + '/images/geoinset/karnaphuli.jpg');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
    const json = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const graph = json['@graph'];
    const software = graph.find(n => n['@type'] === 'SoftwareSourceCode');
    const app = graph.find(n => n['@type'] === 'WebApplication');
    const person = graph.find(n => n['@type'] === 'Person');
    const webpage = graph.find(n => n['@type'] === 'WebPage');
    const crumbs = graph.find(n => n['@type'] === 'BreadcrumbList');
    expect(software.name).toBe('GeoInset Bangladesh');
    expect(software.version).toBe('1.4.0');
    expect(software.codeRepository).toBe(repo);
    expect(software.license).toBe(repo + '/blob/v1.4.0/LICENSE');
    expect(software.author['@id']).toBe(person['@id']);
    expect(webpage.mainEntity['@id']).toBe(software['@id']);
    expect(crumbs.itemListElement.at(-1).item).toBe(canonical);
    expect(software.citation).toHaveLength(4);
    expect(software.spatialCoverage.name).toBe('Bangladesh');
    expect(app.url).toBe(base + '/geoinset-bangladesh/');
    expect(app.isAccessibleForFree).toBe(true);
    expect(app.isBasedOn['@id']).toBe(software['@id']);
    expect(webpage.mentions).toContainEqual({ '@id': app['@id'] });
    await expect(page.locator('#web-quick-start')).toBeVisible();
    await expect(page.locator('#colab-quick-start')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Launch Web App' })).toHaveAttribute('href', app.url);
    expect(software.image).toHaveLength(6);
    expect(software.image.some(img => img['@id'] === webpage.primaryImageOfPage['@id'])).toBe(true);
    await expect(page.locator('main .project-byline')).toContainText('Md Mahamud Hasan');
    await expect(page.locator('main .project-byline')).toContainText('Version 1.4.0');
    await expect(page.locator('#single-point')).toBeVisible();
    await expect(page.locator('#data-sources')).toBeVisible();
    await expect(page.locator('main')).toContainText('not independently validated');
    const figures = await page.locator('figure img').evaluateAll(imgs => imgs.map(img => ({ url: new URL(img.src).pathname, alt: img.alt })));
    for (const img of software.image) {
      expect(new URL(img.contentUrl).origin).toBe(base);
      expect(figures).toContainEqual({ url: new URL(img.contentUrl).pathname, alt: img.name });
      expect((await request.get(new URL(img.contentUrl).pathname)).ok()).toBe(true);
    }
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('<loc>' + canonical + '</loc>');
    expect(sitemap).toContain('<loc>' + app.url + '</loc>');
    for (const img of software.image) expect(sitemap).toContain('<image:loc>' + img.contentUrl + '</image:loc>');
    const llms = await (await request.get('/llms.txt')).text();
    expect(llms).toContain(canonical + '#quick-start');
    expect(llms).toContain(app.url);
    expect(llms).toContain(repo + '/releases/tag/v1.4.0');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('User-agent: OAI-SearchBot\nAllow: /');
    expect(robots).toContain('User-agent: GPTBot\nDisallow: /');
  });
});
