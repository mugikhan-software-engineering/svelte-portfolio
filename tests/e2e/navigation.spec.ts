import { expect, openHome, test } from './fixtures';

const sections = {
	'How it works': '#how-it-works',
	'What I build': '#services',
	Experience: '#experience',
	'Get in touch': '#contact'
};

for (const [name, target] of Object.entries(sections)) {
	test(`header link scrolls to ${name}`, async ({ page, isMobile }) => {
		await openHome(page);
		if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
		await page.locator('header.site-header').getByRole('link', { name }).click();
		await expect(page.locator(`${target} h2`)).toBeInViewport();
		const headerBottom = (await page.locator('.site-header').boundingBox())!.height;
		await expect
			.poll(async () => (await page.locator(target).boundingBox())!.y)
			.toBeCloseTo(headerBottom, -1);
		if (isMobile) await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
	});
}

test('hero button scrolls to the contact form', async ({ page }) => {
	await openHome(page);
	await page.getByRole('link', { name: 'Tell me your idea' }).click();
	await expect(page.locator('#contact form')).toBeInViewport();
});

test('mobile menu opens and closes', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'The menu button shows only on small screens');
	await openHome(page);
	const link = page.locator('.site-header').getByRole('link', { name: 'How it works' });
	await expect(link).toBeHidden();
	await page.getByRole('button', { name: 'Open menu' }).click();
	await expect(link).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(link).toBeHidden();
	await page.getByRole('button', { name: 'Open menu' }).click();
	await page.getByRole('button', { name: 'Close menu' }).click();
	await expect(link).toBeHidden();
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

test('the 404 page menu leads back to the home page sections', async ({
	page,
	isMobile,
	browserErrors
}) => {
	await page.goto('/missing');
	browserErrors.length = 0;
	if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
	await page.locator('.site-header').getByRole('link', { name: 'Experience' }).click();
	await expect(page).toHaveURL('/#experience');
	await expect(page.locator('#experience h2')).toBeInViewport();
});
