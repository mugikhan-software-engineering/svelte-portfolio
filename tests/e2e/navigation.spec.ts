import { expect, openHome, test } from './fixtures';

const sections = ['About', 'Services', 'Experience', 'Contact'];

for (const name of sections) {
	test(`header link scrolls to ${name}`, async ({ page, isMobile }) => {
		await openHome(page);
		if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
		await page.locator('header').getByRole('link', { name }).locator('visible=true').click();
		await expect(page.locator(`#${name.toLowerCase()}`)).toBeInViewport();
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
		if (isMobile) await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
	});
}

test('hero button scrolls to the contact form', async ({ page }) => {
	await openHome(page);
	await page.getByRole('link', { name: "Let's Work Together" }).click();
	await expect(page.locator('#contact form')).toBeInViewport();
});

test('mobile menu opens and closes', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'The menu button shows only on small screens');
	await openHome(page);
	await page.getByRole('button', { name: 'Open menu' }).click();
	await expect(page.locator('.mobile-nav')).toHaveClass(/mobile-nav-open/);
	await expect(page.getByRole('link', { name: '01 About' })).toBeVisible();
	await page.locator('.mobile-overlay').click({ position: { x: 20, y: 400 } });
	await expect(page.locator('.mobile-nav')).not.toHaveClass(/mobile-nav-open/);
});

test('footer dialog opens and closes', async ({ page }) => {
	await openHome(page);
	await page.getByRole('button', { name: 'Mugi Khan' }).click();
	const dialog = page.getByRole('dialog');
	await expect(dialog).toContainText('Forever and always.');
	await dialog.getByRole('button').click();
	await expect(dialog).toBeHidden();
	await page.getByRole('button', { name: 'Mugi Khan' }).click();
	await expect(dialog).toBeVisible();
	await expect(async () => {
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden({ timeout: 500 });
	}).toPass();
});

test('footer dialog closes when the backdrop is clicked', async ({ page }) => {
	await openHome(page);
	await page.getByRole('button', { name: 'Mugi Khan' }).click();
	const dialog = page.getByRole('dialog');
	await dialog.getByText('Forever and always.').click();
	await expect(dialog).toBeVisible();
	await page.mouse.click(10, 10);
	await expect(dialog).toBeHidden();
});
