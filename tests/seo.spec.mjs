import { test, expect } from '@playwright/test';

const base = 'https://mahamudses.github.io';
for (const [path, type] of [['/', 'ProfilePage'], ['/cv/', 'WebPage']]) {
  test('SEO metadata and linked identity: ' + path, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(/Md Mahamud Hasan.*Soil & Environmental Sciences/);
    await expect(page.locator('title')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', base + path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', base + path);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', base + '/og-image.png');
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(schema['@context']).toBe('https://schema.org');
    const person = schema['@graph'].find(node => node['@type'] === 'Person');
    const profile = schema['@graph'].find(node => node['@type'] === type);
    expect(person.name).toBe('Md Mahamud Hasan');
    expect(person.affiliation.name).toBe('University of Barishal');
    expect(person.sameAs).toHaveLength(4);
    expect(person.sameAs).toContain('https://orcid.org/0009-0005-8158-8452');
    expect(profile.mainEntity['@id']).toBe(person['@id']);
    expect(profile.url).toBe(base + path);
    expect(schema['@graph'].find(node => node['@type'] === 'WebSite').url).toBe(base + '/');
    expect(await page.locator('a[rel~="me"]').count()).toBeGreaterThanOrEqual(4);
    if (path === '/') {
      await expect(page.locator('main')).not.toContainText('CGPA');
      expect(await page.locator('.interest p').first().evaluate(el => getComputedStyle(el).textAlign)).toBe('justify');
    } else {
      await expect(page.locator('main')).toContainText('CGPA');
      await expect(page.getByRole('button', { name: 'Print / Save PDF' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Download CV (PDF)' })).toHaveAttribute('href', '/cv.pdf');
    }
  });
}

test('crawl files, verification, social image and CV are accessible', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain('<loc>' + base + '/cv/</loc>');
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain('Sitemap: ' + base + '/sitemap.xml');
  expect(await robots.text()).toContain('User-agent: OAI-SearchBot\nAllow: /');
  expect(await robots.text()).toContain('User-agent: GPTBot\nDisallow: /');
  const llms = await request.get('/llms.txt');
  expect(llms.ok()).toBeTruthy();
  const content = (await llms.text()).toLowerCase();
  for (const keyword of ['soil & environmental science', 'soil & environmental sciences', 'soil and environmental science', 'soil and environmental sciences', 'soil, water and environment']) {
    expect(content).toContain(keyword);
  }
  const image = await request.get('/og-image.png');
  expect(image.ok()).toBeTruthy();
  const bytes = await image.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  const verification = await request.get('/google30208d0e349de42e.html');
  expect(verification.ok()).toBeTruthy();
  expect(await verification.text()).toContain('google-site-verification: google30208d0e349de42e.html');
  const pdf = await request.get('/cv.pdf');
  expect(pdf.ok()).toBeTruthy();
  expect((await pdf.body()).subarray(0,4).toString()).toBe('%PDF');
});
