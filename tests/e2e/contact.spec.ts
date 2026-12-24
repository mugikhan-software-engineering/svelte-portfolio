import type { Page } from '@playwright/test';
import { expect, openHome, test } from './fixtures';

const message = 'I would like a new website for my business.';

async function fillForm(page: Page, email: string) {
	await page.getByLabel('Your name').fill('Test Person');
	await page.getByLabel('Your email').fill(email);
	await page.getByRole('radio', { name: 'An online shop' }).check();
	await page.getByLabel('What do you have in mind?').fill(message);
}

// The contact endpoint returns its real status, which the browser logs.
const failedRequest = (status: number) =>
	expect.stringContaining(`the server responded with a status of ${status}`);

const submit = (page: Page) => page.getByRole('button', { name: 'Send message' }).click();

test('sends the message and confirms it', async ({ page, request }, { project }) => {
	const email = `success-${project.name}-${Date.now()}@example.com`;
	await openHome(page);
	await fillForm(page, email);
	await submit(page);
	await expect(page.getByRole('heading', { name: 'Thanks, Test Person!' })).toBeFocused();
	await expect(page.getByText(`I'll reply to ${email}.`)).toBeVisible();
	await page.getByRole('button', { name: 'Send another message' }).click();
	await expect(page.getByLabel('Your name')).toHaveValue('');
	await expect(page.getByLabel('What do you have in mind?')).toHaveValue('');

	const emails: { email: string }[] = await (await request.get('/__e2e/emails')).json();
	expect(emails.filter((sent) => sent.email === email)).toEqual([
		{ name: 'Test Person', email, service: 'Ecommerce website', message }
	]);
});

test('escapes HTML before it reaches the email', async ({ page, request }, { project }) => {
	const email = `html-${project.name}-${Date.now()}@example.com`;
	await openHome(page);
	await fillForm(page, email);
	await page.getByLabel('Your name').fill('<b>Test</b>');
	await page
		.getByLabel('What do you have in mind?')
		.fill('<a href="https://evil.example">Tom & Jerry\'s</a>');
	await submit(page);
	await expect(page.getByRole('heading', { name: 'Thanks,' })).toBeVisible();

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
	await expect(page.getByLabel('What do you have in mind?')).toHaveValue(message);
	expect(await page.evaluate('window.__turnstileResets')).toBe(1);
	expect(browserErrors.splice(0)).toEqual([failedRequest(401)]);
});

test('shows an error when the email API fails', async ({ page, browserErrors }) => {
	await openHome(page);
	await fillForm(page, 'api-failure@example.com');
	await submit(page);
	await expect(page.getByText('Your email failed to send!')).toBeVisible();
	expect(browserErrors.splice(0)).toEqual([failedRequest(400)]);
});

test('sending early shows what is missing and moves to the first gap', async ({ page }) => {
	await openHome(page);
	const errors = page.locator('#contact .error-message');
	await expect(errors).toHaveCount(0);
	await submit(page);
	await expect(errors).toHaveText([
		'Please tell me a little about your idea',
		'Please enter your name',
		'Please enter a valid email address'
	]);
	await expect(page.getByLabel('What do you have in mind?')).toBeFocused();

	await fillForm(page, 'not-an-email');
	await expect(errors).toHaveText(['Please enter a valid email address']);
	await submit(page);
	await expect(page.getByLabel('Your email')).toBeFocused();
	await page.getByLabel('Your email').fill('valid@example.com');
	await expect(errors).toHaveCount(0);
});

test('typing shows no errors before the first try', async ({ page }) => {
	await openHome(page);
	await fillForm(page, 'not-an-email');
	await page.getByLabel('Your name').focus();
	await expect(page.locator('#contact .error-message')).toHaveCount(0);
});

test('asks the visitor to wait when the security check is not ready', async ({ page }) => {
	await page.addInitScript('window.__turnstileToken = ""');
	await openHome(page);
	await fillForm(page, 'waiting@example.com');
	await submit(page);
	await expect(page.getByRole('alert')).toContainText('Please wait for the security check');
});
