import type { Page } from '@playwright/test';
import { expect, openHome, test } from './fixtures';

const opacities = (page: Page, step: number) =>
	page
		.locator(`.story-shop [data-step="${step}"]`)
		.evaluateAll((bricks) => bricks.map((brick) => Number(getComputedStyle(brick).opacity)));

const scrollToStep = (page: Page, step: number) =>
	page
		.locator('.story-step')
		.nth(step - 1)
		.evaluate((element) => {
			const top = window.scrollY + element.getBoundingClientRect().top;
			window.scrollTo({ top: top - window.innerHeight * 0.25, behavior: 'instant' });
		});

const isBuilt = (values: number[]) => values.every((value) => value === 1);
const isApart = (values: number[]) => values.every((value) => value === 0);

test('scrolling builds the shop, and scrolling back takes it apart', async ({ page }) => {
	await openHome(page);
	await expect.poll(async () => isApart(await opacities(page, 2))).toBe(true);
	await scrollToStep(page, 2);
	await expect.poll(async () => isBuilt(await opacities(page, 2))).toBe(true);
	expect(isApart(await opacities(page, 4))).toBe(true);
	await scrollToStep(page, 6);
	await expect.poll(async () => isBuilt(await opacities(page, 6))).toBe(true);
	await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
	await expect.poll(async () => isApart(await opacities(page, 2))).toBe(true);
});

test('the skip link leaves the story', async ({ page }) => {
	await openHome(page);
	await scrollToStep(page, 1);
	await page.getByRole('link', { name: 'Skip the story' }).click();
	await expect(page.getByRole('heading', { name: 'What I build' })).toBeInViewport();
});

test('a business name appears on every sign and starts the message', async ({ page }) => {
	await openHome(page);
	const signs = page.locator('.sign-text');
	const message = page.locator('#contact').getByLabel('What do you have in mind?');
	await expect(signs).toHaveText(['Your shop', 'Your shop', 'Your shop']);
	const name = page.getByLabel('What is your business called?');
	await name.fill("Joe's <b>Café</b>");
	await expect(signs).toHaveText(Array(3).fill("Joe's <b>Café</b>"));
	await expect(message).toHaveValue("My business is called Joe's <b>Café</b>. ");
	await name.fill('');
	await expect(signs).toHaveText(Array(3).fill('Your shop'));
	await expect(message).toHaveValue('');
});

test('any business name fits on the sign', async ({ page }) => {
	await openHome(page);
	await page.evaluate(() => document.fonts.ready);
	const sign = page.locator('.story-shop [data-step="6"]');
	for (const name of ['WWWWWWWWWWWWWWWWWWWWWWWW', 'MZANSI PLUMBING AND SONS', 'Bo']) {
		await page.getByLabel('What is your business called?').fill(name);
		await expect(sign.locator('text')).toHaveText(name);
		const [board, text] = await sign.evaluate((element) => [
			element.querySelector('polygon')!.getBoundingClientRect().width,
			element.querySelector('text')!.getBoundingClientRect().width
		]);
		expect(text, name).toBeLessThan(board);
	}
});

test('a new business name keeps a message the visitor has edited', async ({ page }) => {
	await openHome(page);
	const message = page.locator('#contact').getByLabel('What do you have in mind?');
	await message.fill('I need an online shop for my bakery.');
	await page.getByLabel('What is your business called?').fill('Bakery');
	await expect(page.locator('.sign-text').first()).toHaveText('Bakery');
	await expect(message).toHaveValue('I need an online shop for my bakery.');
});

test.describe('with reduced motion', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });
	test('the shop is already built', async ({ page }) => {
		await openHome(page);
		for (const step of [1, 2, 3, 4, 5, 6]) expect(isBuilt(await opacities(page, step))).toBe(true);
	});
});

test('every shop in the first section shows whole', async ({ page }) => {
	for (const [width, height] of [
		[390, 844],
		[900, 700],
		[1280, 720],
		[1440, 900],
		[1920, 1080]
	]) {
		await page.setViewportSize({ width, height });
		await openHome(page);
		const gaps = await page.locator('.hero').evaluate((hero) => {
			const section = hero.getBoundingClientRect();
			return [...hero.querySelectorAll('.hero-steps svg')].map((svg) => {
				const model = svg.getBoundingClientRect();
				return Math.min(section.bottom - model.bottom, section.right - model.right);
			});
		});
		expect(Math.min(...gaps), `${width}x${height}`).toBeGreaterThan(0);
	}
});

test('no screen size scrolls sideways', async ({ page }) => {
	for (const width of [320, 360, 768, 900, 1024, 1920]) {
		await page.setViewportSize({ width, height: 800 });
		await openHome(page);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow, `${width}px`).toBe(0);
	}
});
