import { test as base, expect, type Page } from '@playwright/test';

const turnstileStub = `window.turnstile = {
	render(node) {
		const input = document.createElement('input');
		input.type = 'hidden';
		input.name = 'cf-turnstile-response';
		input.value = window.__turnstileToken ?? 'e2e-pass';
		node.append(input);
		return 'e2e-widget';
	},
	reset() { window.__turnstileResets = (window.__turnstileResets ?? 0) + 1; },
	remove() {}
};`;

export const test = base.extend<{ browserErrors: string[] }>({
	browserErrors: [
		async ({ page, baseURL }, use) => {
			const errors: string[] = [];
			page.on('pageerror', (error) => errors.push(error.message));
			page.on('console', (message) => {
				const failedHydration = message.text().includes('Failed to hydrate');
				if (message.type() === 'error' || failedHydration) errors.push(message.text());
			});
			await page.route(
				(url) => url.origin !== baseURL,
				(route) => {
					const url = route.request().url();
					if (url.startsWith('https://challenges.cloudflare.com/turnstile/')) {
						return route.fulfill({ contentType: 'text/javascript', body: turnstileStub });
					}
					errors.push(`Unexpected external request: ${url}`);
					return route.abort();
				}
			);
			await use(errors);
			expect(errors).toEqual([]);
		},
		{ auto: true }
	]
});

export async function openHome(page: Page) {
	await page.goto('/');
	// Turnstile renders only after hydration.
	await expect(page.locator('input[name="cf-turnstile-response"]')).toBeAttached();
}

export { expect };
