import type { Page } from '@playwright/test';
import { expect, openHome, test } from './fixtures';

const opacities = (page: Page, step: number) =>
	page
		.locator(`.story-phone [data-step="${step}"]`)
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

test('scrolling builds the app, and scrolling back takes it apart', async ({ page }) => {
	await openHome(page);
	await expect.poll(async () => isApart(await opacities(page, 2))).toBe(true);
	await scrollToStep(page, 2);
	await expect.poll(async () => isBuilt(await opacities(page, 2))).toBe(true);
	expect(isApart(await opacities(page, 4))).toBe(true);
	await scrollToStep(page, 5);
	await expect.poll(async () => isBuilt(await opacities(page, 5))).toBe(true);
	await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
	await expect.poll(async () => isApart(await opacities(page, 2))).toBe(true);
});

test('the skip link leaves the story', async ({ page }) => {
	await openHome(page);
	await scrollToStep(page, 1);
	await page.getByRole('link', { name: 'Skip this part' }).click();
	await expect(
		page.getByRole('heading', { name: 'What should I build for you?' })
	).toBeInViewport();
});

const nameField = (page: Page) => page.getByLabel('What will you call it?');
const messageField = (page: Page) =>
	page.locator('#contact').getByLabel('What do you have in mind?');

test('an app name appears on every phone and starts the message', async ({ page }) => {
	await openHome(page);
	const names = page.locator('.app-name');
	await expect(names).toHaveText(Array(4).fill('Your app'));
	await nameField(page).fill("Joe's <b>Café</b>");
	await expect(names).toHaveText(Array(4).fill("Joe's <b>Café</b>"));
	await expect(messageField(page)).toHaveValue("I want to call it Joe's <b>Café</b>. ");
	await nameField(page).fill('');
	await expect(names).toHaveText(Array(4).fill('Your app'));
	await expect(messageField(page)).toHaveValue('');
});

test('any app name fits on the screen', async ({ page }) => {
	await openHome(page);
	await page.evaluate(() => document.fonts.ready);
	const name = page.locator('.story-phone .app-name');
	const longest = 7.1 * 34.64;
	for (const value of ['WWWWWWWWWWWWWWWWWWWWWWWW', 'MZANSI PLUMBING AND SONS', 'Bo']) {
		await nameField(page).fill(value);
		await expect(name).toHaveText(value);
		const width = await name.evaluate((element) => (element as SVGTextElement).getBBox().width);
		expect(width, value).toBeLessThan(longest);
	}
});

test('a new app name keeps a message the visitor has edited', async ({ page }) => {
	await openHome(page);
	await messageField(page).fill('I need an online shop for my bakery.');
	await nameField(page).fill('Bakery');
	await expect(page.locator('.app-name').first()).toHaveText('Bakery');
	await expect(messageField(page)).toHaveValue('I need an online shop for my bakery.');
});

test('each box picks its option in the contact form', async ({ page }) => {
	await openHome(page);
	const contact = page.locator('#contact');
	for (const [button, option] of [
		['Build my website', 'A website'],
		['Build my app', 'A mobile app'],
		['Build my shop', 'An online shop']
	]) {
		await page.getByRole('link', { name: button }).click();
		await expect(contact.getByRole('radio', { name: option })).toBeChecked();
		await expect(contact.locator('form')).toBeInViewport();
		await contact.getByRole('radio', { name: 'Not sure yet' }).check();
	}
});

test.describe('with reduced motion', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });
	test('the app is already built', async ({ page }) => {
		await openHome(page);
		for (const step of [1, 2, 3, 4, 5]) expect(isBuilt(await opacities(page, step))).toBe(true);
	});
});

test('the first section shows the whole phone beside the text', async ({ page }) => {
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
			const phone = hero.querySelector('.hero-phone')!.getBoundingClientRect();
			return [
				phone.left - section.left,
				section.right - phone.right,
				section.bottom - phone.bottom
			];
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
