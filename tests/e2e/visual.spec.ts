import type { Page } from '@playwright/test';
import { expect, floorIsDrawn, openHome, test } from './fixtures';

// Reduced motion shows the finished phone, so the capture does not depend on scroll timing.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const footerText = (page: Page) => page.locator('.site-footer > div');

test('home page looks the same', async ({ page }) => {
	await openHome(page);
	await page.evaluate(() => document.fonts.ready);
	await floorIsDrawn(page);
	await expect(page).toHaveScreenshot('home.png', { fullPage: true, mask: [footerText(page)] });
});

test('footer dialog looks the same', async ({ page }) => {
	await openHome(page);
	await page.getByRole('button', { name: 'Mugi Khan' }).click();
	await expect(page.getByRole('dialog')).toHaveScreenshot('dialog.png');
});

test('404 page looks the same', async ({ page, browserErrors }) => {
	await page.goto('/does-not-exist');
	await page.evaluate(() => document.fonts.ready);
	await expect(page).toHaveScreenshot('not-found.png', { mask: [footerText(page)] });
	browserErrors.length = 0;
});
