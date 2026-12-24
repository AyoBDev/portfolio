import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all sections render in default order and the quiz is hidden', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main[data-sections] > section').evaluateAll((s) => s.map((e) => e.id));
    expect(ids).toEqual(['hero', 'olympus-vision', 'careomni', 'projects', 'experience', 'certifications', 'skills', 'writing', 'testimonials', 'contact']);
    await expect(page.locator('[data-quiz]')).toBeHidden();
    await expect(page.getByText('Private repo · walkthrough on request')).toBeVisible();
    await expect(page.getByText('Internship')).toBeVisible();
    await expect(page.getByText('4.39 / 5.0')).toBeVisible();
  });
});
test('no axe violations on the full page', async ({ page }) => {
  await page.goto('/?skip=1');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(r.violations).toEqual([]);
});
test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/?skip=1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
test('external article links are safe', async ({ page }) => {
  await page.goto('/?skip=1');
  for (const a of await page.locator('#writing a[href^="https://medium.com"]').all())
    expect(await a.getAttribute('rel')).toContain('noopener');
});
test('featured projects link to their live site and verified certs link to Credly', async ({ page }) => {
  await page.goto('/?skip=1');
  const live = page.locator('#olympus-vision a', { hasText: 'Live site' });
  await expect(live).toHaveAttribute('href', 'https://www.olympusvisions.com/');
  await expect(page.locator('#careomni a', { hasText: 'Live site' })).toHaveCount(0);
  await expect(page.locator('#certifications a[href^="https://www.credly.com/badges/"]')).toHaveCount(4);
});
test('Olympus demo video loads only on demand, with controls and sound left to the visitor', async ({ page }) => {
  await page.goto('/?skip=1');
  const video = page.locator('#olympus-vision video');
  await expect(video).toHaveCount(1);
  await expect(video).toHaveAttribute('src', '/media/olympus-demo.mp4');
  await expect(video).toHaveAttribute('poster', '/media/olympus-demo-poster.jpg');
  await expect(video).toHaveAttribute('preload', 'none');
  expect(await video.evaluate((v: HTMLVideoElement) => v.controls && !v.autoplay)).toBe(true);
  const res = await page.request.get('/media/olympus-demo.mp4');
  expect(res.status()).toBe(200);
});
test('CareOmni offers a demo login by email, never a public password', async ({ page }) => {
  await page.goto('/?skip=1');
  const request = page.locator('#careomni a[href^="mailto:"]', { hasText: 'Request a demo login' });
  await expect(request).toHaveCount(1);
  expect(decodeURIComponent((await request.getAttribute('href')) ?? '')).toContain('CareOmni demo login');
  await expect(page.locator('#careomni')).not.toContainText(/password/i);
});
test('Olympus demo video has English captions', async ({ page }) => {
  await page.goto('/?skip=1');
  const track = page.locator('#olympus-vision video track[kind="captions"]');
  await expect(track).toHaveAttribute('srclang', 'en');
  const src = await track.getAttribute('src');
  const res = await page.request.get(src ?? '');
  expect(res.status()).toBe(200);
  expect(await res.text()).toMatch(/^WEBVTT/);
});
test('AWS certifications show their official badge images, in the hero and the certifications list', async ({ page }) => {
  await page.goto('/?skip=1');
  const listBadges = page.locator('#certifications img.cert-badge-image');
  await expect(listBadges).toHaveCount(4);
  const heroBadge = page.locator('#hero img.hero-badge-image');
  await expect(heroBadge).toHaveCount(1);
  await expect(page.locator('#hero .badge-name')).toHaveText('AWS Certified Generative AI Developer – Professional');
  for (const img of [...(await listBadges.all()), heroBadge]) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    // The certificate name is already in text next to it, so the image is decorative.
    await expect(img).toHaveAttribute('alt', '');
  }
});
for (const width of [320, 768, 1024, 1280, 1440]) {
  test(`certification text stays inside its card at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/?skip=1');
    const overflowingCards = await page.locator('#certifications .cert-badge').evaluateAll((cards) =>
      cards.filter((card) => card.scrollWidth > card.clientWidth).map((card) => card.textContent),
    );
    expect(overflowingCards).toEqual([]);
  });
}
test('every mascot on the page uses a real Bitmoji pose, not the placeholder', async ({ page }) => {
  await page.goto('/');
  const mascots = page.locator('[data-mascot] img');
  expect(await mascots.count()).toBeGreaterThanOrEqual(3);
  for (const img of await mascots.all()) {
    expect(await img.getAttribute('src')).not.toContain('placeholder');
  }
  const poses = await page.locator('[data-mascot]').evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute('data-pose')))].sort());
  expect(poses).toEqual(['celebrating', 'thinking', 'wave']);
});
test('contact section shows the real photo and no Bitmoji, with a descriptive alt', async ({ page }) => {
  await page.goto('/?skip=1');
  const photo = page.locator('#contact img.contact-photo-image');
  await expect(photo).toHaveCount(1);
  await expect(photo).toHaveAttribute('alt', 'Photo of Ayomikun Ayobami');
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(page.locator('#contact [data-mascot]')).toHaveCount(0);
  await expect(page.locator('#contact')).not.toContainText('The real me');
  // Only the contact section carries the photo; the hero stays Bitmoji-only.
  await expect(page.locator('#hero img.contact-photo-image')).toHaveCount(0);
});
test('client testimonials sit just before contact, with honest credits and a link to all reviews', async ({ page }) => {
  await page.goto('/?skip=1');
  const cards = page.locator('#testimonials .testimonial');
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    await expect(card.locator('blockquote')).not.toBeEmpty();
    await expect(card.locator('figcaption')).not.toBeEmpty();
  }
  // Upwork reviews show their 5-star rating in a way screen readers can read.
  await expect(page.locator('#testimonials [aria-label="Rated 5 out of 5"]')).toHaveCount(2);
  await expect(page.locator('#testimonials a', { hasText: 'See all reviews on Upwork' })).toHaveAttribute(
    'href',
    'https://www.upwork.com/freelancers/~01f037b49074acf50b',
  );
  // Contract amounts and hourly rates from the review screenshots never appear.
  await expect(page.locator('#testimonials')).not.toContainText('$');
});
test('education card lists the university leadership roles under their own heading', async ({ page }) => {
  await page.goto('/?skip=1');
  const card = page.locator('.education-card');
  await expect(card.getByRole('heading', { name: 'Leadership & activities' })).toBeVisible();
  await expect(card.locator('.education-activities > li')).toHaveCount(2);
  await expect(card).toContainText('TIC 2.0 Technical Lead');
  await expect(card).toContainText('Huawei Student Club');
});
test('a Download CV button in the hero and contact sections serves the PDF', async ({ page, request }) => {
  await page.goto('/?skip=1');
  for (const section of ['#hero', '#contact']) {
    const link = page.locator(section).getByRole('link', { name: 'Download CV' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('download', /\.pdf$/);
  }
  const href = await page.locator('#hero').getByRole('link', { name: 'Download CV' }).getAttribute('href');
  const response = await request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
});
test('the Arthurite role shows the ONE WITH AI stage photo with a caption, loaded lazily', async ({ page }) => {
  await page.goto('/?skip=1');
  const figure = page.locator('#experience figure.timeline-photo');
  await expect(figure).toHaveCount(1);
  await expect(figure.locator('img')).toHaveAttribute('alt', /presenting/i);
  await expect(figure.locator('img')).toHaveAttribute('loading', 'lazy');
  await expect(figure.locator('figcaption')).toContainText('ONE WITH AI');
  await expect(figure.locator('xpath=ancestor::li[contains(@class, "timeline-item")]')).toContainText('Arthurite Integrated');
});
