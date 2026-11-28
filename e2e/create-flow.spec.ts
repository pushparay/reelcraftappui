import path from 'node:path';

import { expect, test, type Page } from '@playwright/test';

const fixture = (name: string) => path.join(__dirname, 'fixtures', name);

/** The Tone picker is only shown when the server's AI_COPY_ENABLED flag is on. */
const aiCopyEnabled = (page: Page) => page.getByLabel('Tone', { exact: true }).isVisible();

test.describe('create flow', () => {
  test('image → Instagram portrait, copy, then delete', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Free AI Social Media Post Generator' }),
    ).toBeVisible();

    await page.getByLabel('Upload image').setInputFiles(fixture('product.png'));
    await expect(page.getByText(/· ready$/)).toBeVisible();
    // An image defaults to the Instagram 4:5 feed post.
    await expect(page.getByLabel('Format', { exact: true })).toHaveValue('instagram:feed_portrait');
    const ai = await aiCopyEnabled(page);

    await page.getByRole('button', { name: /^Generate/ }).click();
    await expect(page).toHaveURL(/\/jobs\//);
    await expect(page.getByRole('link', { name: /Download/ })).toHaveAttribute('href', /.+/);
    if (ai) await expect(page.getByText('Caption & hashtags')).toBeVisible();

    await page.getByRole('button', { name: /Delete/ }).click();
    await page.getByRole('button', { name: /Delete for good/ }).click();
    await expect(page).toHaveURL(/\/history/);
  });

  test('video → TikTok 9:16 with live progress', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Upload video').setInputFiles(fixture('clip.mp4'));
    await expect(page.getByText(/· ready$/)).toBeVisible();
    await expect(page.getByLabel('Format', { exact: true })).toHaveValue('tiktok:video');

    await page.getByRole('button', { name: /^Generate/ }).click();
    await expect(page).toHaveURL(/\/jobs\//);
    await expect(page.getByLabel('Processing stages')).toBeVisible();
    await expect(page.getByRole('link', { name: /Download/ })).toBeVisible();
    await expect(page.locator('video')).toBeVisible();
    await expect(page.getByText('1080×1920 · 9:16')).toBeVisible();
  });

  test('rejects a file that is not really an image', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Upload image').setInputFiles({
      name: 'fake.png',
      mimeType: 'image/png',
      buffer: Buffer.from('<html>not an image</html>'.repeat(20)),
    });
    await expect(page.getByRole('alert').first()).toContainText(/isn't supported|doesn't match/);
    await expect(page.getByRole('button', { name: /^Generate/ })).toBeDisabled();
  });

  test('explains that YouTube videos cannot be imported', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add Product' }).click();
    await page
      .getByLabel('Product page, image or video file URL')
      .fill('https://www.youtube.com/shorts/CZujMYUg1io');
    await page.getByRole('button', { name: 'Add link' }).click();
    await expect(page.getByRole('alert').first()).toContainText(
      "Videos can't be imported from YouTube",
    );
    await expect(page.getByRole('button', { name: /^Generate/ })).toBeDisabled();
  });

  test('format gallery preselects a format @mobile', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: 'YouTube' }).click();
    await page.getByRole('button', { name: 'YouTube Video thumbnail' }).click();
    await expect(page.getByLabel('Format', { exact: true })).toHaveValue('youtube:thumbnail');
  });

  test('my projects page @mobile', async ({ page }) => {
    await page.goto('/history');
    await expect(page.getByRole('heading', { name: 'My Projects' })).toBeVisible();
    await expect(page.getByRole('link', { name: /New post/ })).toBeVisible();
  });
});
