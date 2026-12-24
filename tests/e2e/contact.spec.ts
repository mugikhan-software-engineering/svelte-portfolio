import type { Page } from '@playwright/test';
import { expect, openHome, test } from './fixtures';

const message = 'I would like a new website for my business.';

async function fillForm(page: Page, email: string) {
	await page.getByLabel('Name').fill('Test Person');
	await page.getByLabel('Email', { exact: false }).and(page.locator('input')).fill(email);
	await page.getByLabel('What are you interested in?').selectOption('Ecommerce website');
	await page.getByLabel('Message').fill(message);
}

// A failed form action returns its real status, which the browser logs.
const failedRequest = (status: number) =>
	expect.stringContaining(`the server responded with a status of ${status}`);

const submit = (page: Page) => page.getByRole('button', { name: 'Send Message' }).click();

test('sends the message and resets the form', async ({ page, request }, { project }) => {
	const email = `success-${project.name}-${Date.now()}@example.com`;
	await openHome(page);
	await fillForm(page, email);
	await submit(page);
	await expect(page.getByText('Your email has been sent!')).toBeVisible();
	await expect(page.getByLabel('Name')).toHaveValue('');
	await expect(page.getByLabel('Message')).toHaveValue('');
	expect(await page.evaluate('window.__turnstileResets')).toBe(1);

	const emails: { email: string }[] = await (await request.get('/__e2e/emails')).json();
	expect(emails.filter((sent) => sent.email === email)).toEqual([
		{ name: 'Test Person', email, service: 'Ecommerce website', message }
	]);
});

test('escapes HTML before it reaches the email', async ({ page, request }, { project }) => {
	const email = `html-${project.name}-${Date.now()}@example.com`;
	await openHome(page);
	await fillForm(page, email);
	await page.getByLabel('Name').fill('<b>Test</b>');
	await page.getByLabel('Message').fill('<a href="https://evil.example">Tom & Jerry\'s</a>');
	await submit(page);
	await expect(page.getByText('Your email has been sent!')).toBeVisible();

	const emails: { email: string }[] = await (await request.get('/__e2e/emails')).json();
	expect(emails.filter((sent) => sent.email === email)).toEqual([
		{
			name: '&lt;b&gt;Test&lt;/b&gt;',
			email,
			service: 'Ecommerce website',
			message: '&lt;a href=&quot;https://evil.example&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;'
		}
	]);
});

test('shows an error when the CAPTCHA fails', async ({ page, browserErrors }) => {
	await page.addInitScript('window.__turnstileToken = "e2e-fail"');
	await openHome(page);
	await fillForm(page, 'captcha@example.com');
	await submit(page);
	await expect(page.getByText('Invalid CAPTCHA')).toBeVisible();
	await expect(page.getByLabel('Message')).toHaveValue(message);
	expect(browserErrors.splice(0)).toEqual([failedRequest(401)]);
});

test('shows an error when the email API fails', async ({ page, browserErrors }) => {
	await openHome(page);
	await fillForm(page, 'api-failure@example.com');
	await submit(page);
	await expect(page.getByText('Your email failed to send!')).toBeVisible();
	expect(browserErrors.splice(0)).toEqual([failedRequest(400)]);
});

test('blocks the submit button until every field is valid', async ({ page }) => {
	await openHome(page);
	const wrapper = page.locator('.submit-wrapper');
	await expect(wrapper).toHaveCSS('pointer-events', 'none');
	await fillForm(page, 'not-an-email');
	await expect(wrapper).toHaveCSS('pointer-events', 'none');
	await fillForm(page, 'valid@example.com');
	await expect(wrapper).toHaveCSS('pointer-events', 'auto');
});

test('shows an error under each invalid field', async ({ page }) => {
	await openHome(page);
	const emailError = page.getByText('Please enter a valid email address');
	const messageError = page.getByText('Please enter message longer than 20 characters');
	await expect(emailError).toBeHidden();
	await expect(messageError).toBeHidden();

	await fillForm(page, 'not-an-email');
	await page.getByLabel('Message').fill('Too short');
	await page.getByLabel('Name').focus();
	await expect(emailError).toBeVisible();
	await expect(messageError).toBeVisible();

	await fillForm(page, 'valid@example.com');
	await page.getByLabel('Name').focus();
	await expect(emailError).toBeHidden();
	await expect(messageError).toBeHidden();
});

test('the server rejects missing fields', async ({ request, baseURL }) => {
	const response = await request.post('/?/sendEmail', {
		headers: { origin: baseURL!, accept: 'application/json' },
		form: { name: 'Test Person', 'cf-turnstile-response': 'e2e-pass' }
	});
	expect(await response.json()).toMatchObject({ type: 'failure', status: 422 });
});
