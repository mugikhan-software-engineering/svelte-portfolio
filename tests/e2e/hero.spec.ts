import type { Page } from '@playwright/test';
import { expect, floorIsDrawn, openHome, test } from './fixtures';

const readFloor = (page: Page) =>
	page.locator('.hero-floor').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

async function isMoving(page: Page) {
	const before = await readFloor(page);
	await page.waitForTimeout(250);
	return before !== (await readFloor(page));
}

test('the floor moves until the visitor pauses it', async ({ page }) => {
	await openHome(page);
	await floorIsDrawn(page);
	expect(await isMoving(page)).toBe(true);
	await page.getByRole('button', { name: 'Pause animation' }).click();
	expect(await isMoving(page)).toBe(false);
	await page.getByRole('button', { name: 'Play animation' }).click();
	expect(await isMoving(page)).toBe(true);
});

test('the last pieces land on the phone', async ({ page }) => {
	await openHome(page);
	const getOffset = () =>
		page
			.locator('.hero-phone [data-part="card"]')
			.evaluate((part: SVGGElement) => part.transform.baseVal.consolidate()?.matrix.f ?? 0);
	expect(await getOffset()).toBeLessThan(0);
	await expect.poll(getOffset).toBe(0);
});

test('clicks and drags do not highlight the text', async ({ page }) => {
	await openHome(page);
	await page.getByRole('heading', { level: 1 }).click({ clickCount: 3 });
	await page.locator('.hero-offer p').click({ clickCount: 3 });
	expect(await page.evaluate(() => String(window.getSelection()))).toBe('');
});

test.describe('with reduced motion', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });

	test('the floor stays still and needs no pause button', async ({ page }) => {
		await openHome(page);
		await floorIsDrawn(page);
		expect(await isMoving(page)).toBe(false);
		await expect(page.getByRole('button', { name: 'Pause animation' })).toHaveCount(0);
	});
});
