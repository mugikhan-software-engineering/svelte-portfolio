import { expect, openHome, test } from './fixtures';

test('home page keeps its content and structure', async ({ page }) => {
	await openHome(page);
	expect(await page.locator('main').ariaSnapshot()).toMatchSnapshot('home-main.txt');
	await expect(page.locator('footer')).toContainText(/Copyright © \d{4}\. All Rights Reserved/);
});

test('home page keeps its metadata', async ({ page }) => {
	await openHome(page);
	await expect(page).toHaveTitle('Mugi Khan: Software Engineer');
	await expect(page.locator('meta[name="description"]')).toHaveAttribute(
		'content',
		/portfolio website made with TanStack Start for Mugi Khan/
	);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://mugikhan.com/'
	);
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminus');
});

test('contact links keep their targets', async ({ page }) => {
	await openHome(page);
	const contact = page.locator('#contact');
	const links = {
		Email: 'mailto:mugikhan@gmail.com',
		LinkedIn: 'https://www.linkedin.com/in/mughees-khan-9261aa15b/',
		GitHub: 'https://github.com/mugikhan'
	};
	for (const [name, href] of Object.entries(links)) {
		const link = contact.getByRole('link', { name, exact: true });
		await expect(link).toHaveAttribute('href', href);
		await expect(link.locator('svg')).toBeVisible();
	}
});

test('every image and icon on the home page renders', async ({ page }) => {
	await openHome(page);
	const broken = await page
		.locator('img')
		.evaluateAll((images) =>
			(images as HTMLImageElement[]).filter((i) => !i.naturalWidth).map((i) => i.src)
		);
	expect(broken).toEqual([]);
	for (const icon of await page.locator('main svg').all()) {
		expect(await icon.locator('*').count()).toBeGreaterThan(0);
	}
});

test('unknown pages show the 404 page and link home', async ({ page, browserErrors }) => {
	const response = await page.goto('/does-not-exist');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();
	await expect(async () => {
		await page.getByRole('button', { name: 'Back to home' }).click();
		await expect(page).toHaveURL('/', { timeout: 1000 });
	}).toPass();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Mugi');
	const expected = browserErrors.findIndex((error) => error.includes('404'));
	if (expected >= 0) browserErrors.splice(expected, 1);
});

test('sitemap, robots, and favicons are served', async ({ request }) => {
	const sitemap = await request.get('/sitemap.xml');
	expect(sitemap.headers()['content-type']).toBe('application/xml');
	expect(sitemap.headers()['cache-control']).toBe('max-age=3600, s-maxage=3600');
	const locations = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
	expect(locations).toEqual(['https://mugikhan.com', 'https://www.mugikhan.com']);
	for (const file of ['robots.txt', 'favicons/favicon.ico', 'favicons/site.webmanifest']) {
		expect((await request.get(`/${file}`)).status(), file).toBe(200);
	}
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the server renders every section', async ({ page }) => {
		await page.goto('/');
		for (const id of ['about', 'services', 'experience', 'contact']) {
			await expect(page.locator(`#${id} h2`).first()).toBeAttached();
		}
		await expect(page.locator('.experience-card')).toHaveCount(4);
	});
});

test('a visitor whose clock is in another year sees the same footer', async ({ page }) => {
	await page.clock.setFixedTime('2031-01-01T00:30:00Z');
	await openHome(page);
	const year = new Date().getFullYear();
	await expect(page.locator('footer')).toContainText(`Copyright © ${year}.`);
});

test('experience dates keep their spacing', async ({ page, isMobile }) => {
	await openHome(page);
	const text = await page.locator('#experience').innerText();
	expect(text).toContain(isMobile ? 'JUN 2023 - FEB 2024' : 'JUN 2023 → FEB 2024');
});
