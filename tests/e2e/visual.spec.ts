import type { Page } from '@playwright/test';
import { expect, openHome, test } from './fixtures';

async function settle(page: Page) {
	await page.evaluate(() => document.fonts.ready);
	// Service cards appear only after they enter the viewport.
	await page.locator('.services-container').scrollIntoViewIfNeeded();
	await expect(page.locator('.primary-card.card-visible')).toHaveCount(2);
	await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
	await expect(page.locator('.hero-text-container')).toHaveClass(/animate-in/);
}

test('home page looks the same', async ({ page }) => {
	await openHome(page);
	await settle(page);
	await expect(page).toHaveScreenshot('home.png', {
		fullPage: true,
		mask: [page.locator('footer .text-md')]
	});
});

test('footer dialog looks the same', async ({ page }) => {
	await openHome(page);
	await page.getByRole('button', { name: 'Mugi Khan' }).click();
	await expect(page.getByRole('dialog')).toHaveScreenshot('dialog.png');
});

test('404 page looks the same', async ({ page, browserErrors }) => {
	await page.goto('/does-not-exist');
	await page.evaluate(() => document.fonts.ready);
	await expect(page).toHaveScreenshot('not-found.png', { mask: [page.locator('footer .text-md')] });
	browserErrors.length = 0;
});
